import { action, wrap } from '@reatom/core';

import {
  cancelDefinitionPublication,
  publicationRequestPending,
  publishDefinition,
} from '../publication/publication-actions';
import { refreshDefinitionList } from './definition-list';
import {
  createDefinitionRequest,
  definitionListActiveAtom,
  definitionListAtom,
} from './list-state';

export const createDefinitionFromList = action(
  async (name: string): Promise<string | null> => {
    if (!definitionListActiveAtom() || createDefinitionRequest.pending() > 0) {
      return null;
    }

    try {
      return await wrap(createDefinitionRequest(name));
    } catch {
      // The request exposes errors; aborted requests must not open an editor.
      return null;
    }
  },
  'design.list.create',
);

export const publishDefinitionRow = action(
  async (id: string): Promise<void> => {
    const row = definitionListAtom()?.items.find(
      (item) => item.definitionId === id,
    );

    if (
      !definitionListActiveAtom() ||
      !row ||
      publicationRequestPending() ||
      (row.draftState !== 'EDITABLE' && row.editingStatus !== 'FAILED')
    ) {
      return;
    }

    try {
      await wrap(
        publishDefinition({
          definitionId: id,
          draftId: row.draftId,
          expectedRevision: row.revision,
        }),
      );
    } finally {
      await wrap(refreshDefinitionList());
    }
  },
  'design.list.publish',
);

/** A dialog can pass the operation it displayed, never silently substitute a retry. */
export const cancelDefinitionRow = action(
  async (id: string, expectedPublicationId?: string): Promise<void> => {
    const row = definitionListAtom()?.items.find(
      (item) => item.definitionId === id,
    );
    const publicationId = expectedPublicationId ?? row?.pendingPublicationId;

    if (
      !definitionListActiveAtom() ||
      !publicationId ||
      publicationRequestPending()
    ) {
      return;
    }

    try {
      await wrap(
        cancelDefinitionPublication({ definitionId: id, publicationId }),
      );
    } finally {
      await wrap(refreshDefinitionList());
    }
  },
  'design.list.cancel',
);
