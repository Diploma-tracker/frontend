import type {
  ProjectDefinitionDraftDTO,
  ProjectDefinitionSummary,
} from '@repo/api/model';

export type PublicationStatus =
  | 'PUBLISHING'
  | 'WAITING_RETRY'
  | 'FAILED'
  | 'SUCCEEDED'
  | 'CANCELLED';

export const isPublicationStatus = (
  value: string,
): value is PublicationStatus =>
  ['PUBLISHING', 'WAITING_RETRY', 'FAILED', 'SUCCEEDED', 'CANCELLED'].includes(
    value,
  );

export const hasActivePublication = (
  state: ProjectDefinitionSummary,
): boolean =>
  state.publication?.status === 'PUBLISHING' ||
  state.publication?.status === 'WAITING_RETRY';

/** Content coordinates are independent of status-only publication updates. */
export const draftCoordinatesMatch = (
  draft: ProjectDefinitionDraftDTO,
  state: ProjectDefinitionSummary,
): boolean =>
  draft.metadata.draftId === state.draftId &&
  draft.metadata.revision === state.revision &&
  draft.metadata.baseVersion === state.currentVersion;
