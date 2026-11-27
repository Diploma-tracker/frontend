import { atom, computed } from '@reatom/core';

import type { ProjectDefinitionDraftDTO } from '@repo/api/model';

import { definitionPublicationStatesAtom } from '../publication/publication-tracking';
import { draftCoordinatesMatch } from '../publication/publication-types';

/** Last accepted server document, never a second editable document. */
export const draftAtom = atom<ProjectDefinitionDraftDTO | null>(
  null,
  'design.draft',
);

export const remoteDefinitionChangedAtom = computed(() => {
  const draft = draftAtom();
  const remote =
    draft && definitionPublicationStatesAtom()[draft.definitionId]?.state;
  return Boolean(draft && remote && !draftCoordinatesMatch(draft, remote));
}, 'design.remoteChanged');
