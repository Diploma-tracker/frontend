import { action, atom } from '@reatom/core';

import { definitionReadOnlyAtom, projectFieldsAtom } from './editor-state';
import { getProjectFieldType } from './field-catalog';
import type { ProjectFieldType } from './types';

export const PROJECT_FIELDS_DROPPABLE_ID = 'project-fields-canvas';
export const projectFieldDragId = (type: ProjectFieldType) =>
  `project-field-type-${type}`;
export type ProjectFieldDragSession =
  | { source: 'palette'; type: ProjectFieldType }
  | { source: 'fields'; id: string };
export const projectFieldDragSessionAtom = atom<ProjectFieldDragSession | null>(
  null,
  'projectDefinition.fieldDragSession',
);
/** Palette drop animation target, never an ID for a rejected insertion. */
export const projectFieldDropSessionAtom = atom<{ id: string } | null>(
  null,
  'projectDefinition.fieldDropSession',
);

export const resetProjectFieldDrag = action(() => {
  projectFieldDragSessionAtom.set(null);
  projectFieldDropSessionAtom.set(null);
}, 'projectDefinition.resetFieldDrag');

export const beginProjectFieldDragAction = action(
  (session: ProjectFieldDragSession) => {
    resetProjectFieldDrag();
    if (definitionReadOnlyAtom()) return;
    if (session.source === 'palette') {
      const descriptor = getProjectFieldType(session.type);
      if (!descriptor || descriptor.defaultSettings == null) return;
    } else if (!projectFieldsAtom().some((field) => field.id === session.id))
      return;
    projectFieldDragSessionAtom.set(session);
  },
  'beginProjectFieldDrag',
);

export const endProjectFieldDragAction = action((dropId: string | null) => {
  projectFieldDragSessionAtom.set(null);
  const exists =
    dropId && projectFieldsAtom().some((field) => field.id === dropId);
  projectFieldDropSessionAtom.set(exists ? { id: dropId } : null);
}, 'endProjectFieldDrag');
