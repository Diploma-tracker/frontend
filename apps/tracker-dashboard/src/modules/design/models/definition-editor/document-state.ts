import { atom, computed } from '@reatom/core';

import type { ProjectDefinitionDraftDTO } from '@repo/api/project-definition/model';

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
    draft && definitionPublicationStatesAtom()[draft.definition_id]?.state;
  return Boolean(draft && remote && !draftCoordinatesMatch(draft, remote));
}, 'design.remoteChanged');
