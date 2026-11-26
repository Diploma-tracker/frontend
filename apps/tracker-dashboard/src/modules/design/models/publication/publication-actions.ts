import { networkError } from '@/shared/api/network-error';
import { action, isAbort, withAbort, withAsync, wrap } from '@reatom/core';

import type { ApiError, ApiResponse } from '@repo/api';
import {
  projectsProjectDefinitionsDefinitionIdPublicationsPublicationIdCancelCancelProjectDefinitionPublication as cancelPublication,
  publishProjectDefinition,
} from '@repo/api/project-definition';
import type { PublicationOutcome } from '@repo/api/project-definition/model';

import { refreshDefinitionStates } from './publication-tracking';

interface PublishDefinitionInput {
  definitionId: string;
  draftId: string;
  expectedRevision: number;
}
interface CancelDefinitionInput {
  definitionId: string;
  publicationId: string;
}

export class PublicationRequestError extends Error {
  readonly definitionId: string;
  readonly detail: ApiError;

  constructor(definitionId: string, detail: ApiError) {
    super('Publication request failed');
    this.definitionId = definitionId;
    this.detail = detail;
  }
}

const parseError = (error: unknown): PublicationRequestError =>
  error instanceof PublicationRequestError
    ? error
    : new PublicationRequestError('', networkError());

export const publishDefinition = action(
  async ({
    definitionId,
    draftId,
    expectedRevision,
  }: PublishDefinitionInput): Promise<ApiResponse<PublicationOutcome> | null> => {
    if (publicationRequestPending()) return null;

    cancelDefinitionPublication.error.set(undefined);
    let response: ApiResponse<PublicationOutcome>;

    try {
      response = await wrap(
        publishProjectDefinition(definitionId, {
          draft_id: draftId,
          expected_revision: expectedRevision,
        }),
      );
    } catch (error) {
      if (isAbort(error)) throw error;
      response = { ok: false, data: null, error: networkError() };
    }

    await wrap(refreshDefinitionStates([definitionId]));

    if (!response.ok)
      throw new PublicationRequestError(definitionId, response.error);
    return response;
  },
  'design.publications.publish',
).extend(withAsync({ parseError, cacheParams: true }), withAbort('manual'));

export const cancelDefinitionPublication = action(
  async ({
    definitionId,
    publicationId,
  }: CancelDefinitionInput): Promise<ApiResponse<PublicationOutcome> | null> => {
    if (publicationRequestPending()) return null;

    publishDefinition.error.set(undefined);
    let response: ApiResponse<PublicationOutcome>;

    try {
      response = await wrap(cancelPublication(definitionId, publicationId));
    } catch (error) {
      if (isAbort(error)) throw error;
      response = { ok: false, data: null, error: networkError() };
    }

    await wrap(refreshDefinitionStates([definitionId]));

    if (!response.ok)
      throw new PublicationRequestError(definitionId, response.error);
    return response;
  },
  'design.publications.cancel',
).extend(withAsync({ parseError, cacheParams: true }), withAbort('manual'));

export function publicationRequestPending(): boolean {
  return (
    publishDefinition.pending() + cancelDefinitionPublication.pending() > 0
  );
}

export const resetPublicationRequests = action((ids: string[]): void => {
  for (const request of [publishDefinition, cancelDefinitionPublication]) {
    const id = request.params()?.[0].definitionId;
    if (id && ids.includes(id)) {
      request.abort();
      request.error.set(undefined);
    }
  }
}, 'design.publications.resetRequests');
