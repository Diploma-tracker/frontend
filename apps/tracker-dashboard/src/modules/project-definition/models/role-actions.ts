import { action, computed } from '@reatom/core';

import { definitionReadOnlyAtom, projectRolesAtom } from './editor-state';
import type { ProjectRole } from './types';

export const duplicateRoleIdsAtom = computed(() => {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const { id } of projectRolesAtom()) {
    if (!id) continue;
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return duplicates;
}, 'projectDefinition.duplicateRoleIds');
export const hasDuplicateRoleIdsAtom = computed(
  () => duplicateRoleIdsAtom().size > 0,
  'projectDefinition.hasDuplicateRoleIds',
);

export const addProjectRoleAction = action(() => {
  if (definitionReadOnlyAtom()) return;
  projectRolesAtom.set((roles) => [
    ...roles,
    {
      id: crypto.randomUUID(),
      kind: 'custom',
      name: '',
      slots: 1,
      required: false,
    },
  ]);
}, 'addProjectRole');

export const updateProjectRoleAction = action(
  (id: string, patch: Partial<Pick<ProjectRole, 'name' | 'slots'>>) => {
    if (definitionReadOnlyAtom()) return;
    const roles = projectRolesAtom();
    const index = roles.findIndex((role) => role.id === id);
    const role = roles[index];
    if (!role) return;
    const name = patch.name ?? role.name;
    const slots =
      patch.slots === undefined
        ? role.slots
        : Number.isFinite(patch.slots)
          ? Math.max(1, Math.round(patch.slots))
          : 1;
    if (name === role.name && slots === role.slots) return;
    const next = [...roles];
    next[index] = { ...role, name, slots };
    projectRolesAtom.set(next);
  },
  'updateProjectRole',
);

export const removeProjectRoleAction = action((id: string) => {
  if (definitionReadOnlyAtom()) return;
  const roles = projectRolesAtom();
  const role = roles.find((entry) => entry.id === id);
  if (!role || role.required) return;
  projectRolesAtom.set(roles.filter((entry) => entry.id !== id));
}, 'removeProjectRole');
