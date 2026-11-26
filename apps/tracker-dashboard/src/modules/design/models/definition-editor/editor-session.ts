import { userAtom } from '@/modules/user';
import { networkError } from '@/shared/api/network-error';
import {
  action,
  computed,
  effect,
  withAbort,
  withAsync,
  wrap,
} from '@reatom/core';

import type { ApiError } from '@repo/api';
import {
  getProjectDefinitionDraft,
  updateProjectDefinitionDraft,
} from '@repo/api/project-definition';
import type { ProjectDefinitionDraftDTO } from '@repo/api/project-definition/model';

import { resetPublicationRequests } from '../publication/publication-actions';
import {
  definitionPublicationStatesAtom,
  refreshDefinitionStates,
  trackDefinitions,
  untrackDefinitions,
} from '../publication/publication-tracking';
import { draftAtom } from './document-state';
import {
  bindEditors,
  collectEditors,
  loadEditorCatalog,
  loadEditors,
  resetEditors,
} from './editors';

export { previewErrorAtom, refreshFieldPreviews } from './editors';
export { draftAtom, remoteDefinitionChangedAtom } from './document-state';

let bindings: Array<{ unsubscribe(): void }> = [];

export const loadDesign = action(
  async (definitionId: string): Promise<void> => {
    stopDesignSession();
    const owner = userAtom().id;
    bindings = [
      bindEditors({
        readOnly: designReadOnlyAtom,
        hasDraft: () => draftAtom() !== null,
      }),
      effect(() => {
        if (userAtom().id !== owner) stopDesignSession();
      }, 'design.editorOwner'),
    ];
    try {
      await wrap(loadRequest(definitionId));
    } catch {
      // withAsync exposes load failures; leaving the session aborts adoption.
    }
  },
  'design.load',
);

export const saveDesign = action(async (): Promise<boolean> => {
  if (designReadOnlyAtom() || !draftAtom()) return false;
  loadRequest.error.set(undefined);
  try {
    await wrap(saveRequest());
    return true;
  } catch {
    // Keep local edits and expose the structured request error.
    return false;
  }
}, 'design.save');

export const discardDesign = action(() => {
  const draft = draftAtom();
  if (!draft || designReadOnlyAtom()) return;
  adopt(draft);
  saveRequest.error.set(undefined);
  loadRequest.error.set(undefined);
}, 'design.discard');

export const stopDesignSession = action(() => {
  bindings.forEach((binding) => binding.unsubscribe());
  bindings = [];
  loadRequest.abort();
  saveRequest.abort();
  loadRequest.error.set(undefined);
  saveRequest.error.set(undefined);
  const definitionId = draftAtom()?.definition_id;
  if (definitionId) {
    resetPublicationRequests([definitionId]);
    untrackDefinitions([definitionId]);
  }
  draftAtom.set(null);
  resetEditors();
}, 'design.stop');

export const designLoadingAtom = computed(
  () => loadRequest.pending() > 0,
  'design.loading',
);
export const designBusyAtom = computed(
  () => saveRequest.pending() > 0,
  'design.busy',
);
export const designErrorAtom = computed(
  () => saveRequest.error() ?? loadRequest.error() ?? null,
  'design.error',
);
export const designReadOnlyAtom = computed(
  () =>
    designBusyAtom() ||
    draftAtom()?.metadata.state !== 'EDITABLE' ||
    definitionPublicationStatesAtom()[draftAtom()?.definition_id ?? '']?.state
      ?.draft_state === 'PUBLICATION_PENDING',
  'design.readOnly',
);

const loadRequest = action(async (definitionId: string): Promise<void> => {
  const [response] = await wrap(
    Promise.all([getProjectDefinitionDraft(definitionId), loadEditorCatalog()]),
  );
  if (!response.ok) throw new EditorRequestError(response.error);
  adopt(response.data);
  trackDefinitions([definitionId]);
}, 'design.loadRequest').extend(withAsync({ parseError }), withAbort('manual'));

const saveRequest = action(async (): Promise<void> => {
  const draft = draftAtom();
  if (!draft) return;
  const content = await wrap(collectEditors());
  const response = await wrap(
    updateProjectDefinitionDraft(draft.definition_id, {
      draft_id: draft.metadata.draft_id,
      expected_revision: draft.metadata.revision,
      content,
    }),
  );
  if (!response.ok) throw new EditorRequestError(response.error);
  adopt(response.data);
  // Keep Save pending until observation catches up with the canonical response.
  await wrap(refreshDefinitionStates([draft.definition_id]));
}, 'design.saveRequest').extend(withAsync({ parseError }), withAbort('manual'));

function adopt(draft: ProjectDefinitionDraftDTO): void {
  loadEditors(draft.snapshot);
  draftAtom.set(draft);
}

class EditorRequestError extends Error {
  readonly detail: ApiError;
  constructor(detail: ApiError) {
    super('Editor request failed');
    this.detail = detail;
  }
}

function parseError(error: unknown): ApiError {
  return error instanceof EditorRequestError ? error.detail : networkError();
}
