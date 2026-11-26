import { networkError } from '@/shared/api/network-error';
import { createPollingRegistry } from '@/shared/model/polling-registry';
import { wrap } from '@reatom/core';

import type { ApiError } from '@repo/api';
import { getProjectDefinitionStates } from '@repo/api/project-definition';
import type { ProjectDefinitionSummary } from '@repo/api/project-definition/model';

import { hasActivePublication, isPublicationStatus } from './publication-types';

const fetchBatch = async (ids: string[]) => {
  const response = await wrap(
    getProjectDefinitionStates({ definition_ids: ids }),
  );

  const shouldContinuePolling = (error: ApiError | null): boolean => {
    return !error || ![401, 403, 404].includes(error.status);
  };

  if (!response.ok) {
    const error = response.error;
    return ids.map((id) => ({
      id,
      state: null,
      error,
      continuePolling: shouldContinuePolling(error),
    }));
  }

  return ids.map((id) => {
    const item = response.data.items.find((item) => item.definition_id === id);
    const state = item?.state ?? null;
    const error = observationError(state);

    return {
      id,
      state,
      error,
      continuePolling: shouldContinuePolling(error),
    };
  });
};

const publicationRegistry = createPollingRegistry<
  ProjectDefinitionSummary,
  ApiError
>(
  {
    fetchBatch,
    getInterval: (state) =>
      !state || hasActivePublication(state) ? 1500 : 10000,
    networkError,
    batchSize: 100,
    maxRetryInterval: 30000,
    hiddenInterval: 10000,
  },
  'design.publications',
);

export const definitionPublicationStatesAtom = publicationRegistry.entries;
export const trackDefinitions = publicationRegistry.register;
export const refreshDefinitionStates = publicationRegistry.refresh;

export const untrackDefinitions = publicationRegistry.unregister;

function observationError(
  state: ProjectDefinitionSummary | null,
): ApiError | null {
  if (!state) return { status: 404, message: '', extra: {} };
  if (state.publication && !isPublicationStatus(state.publication.status)) {
    return {
      status: 0,
      message: '',
      extra: { code: 'INVALID_DEFINITION_STATE' },
    };
  }
  return null;
}
