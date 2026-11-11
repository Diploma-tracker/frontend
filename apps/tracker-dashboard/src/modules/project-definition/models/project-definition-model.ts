import { action, atom, computed } from '@reatom/core';

import {
  type ProjectDefinitionEditingData,
  type ProjectDefinitionEntry,
  type ProjectDefinitionOutput,
  type ProjectField,
  type ProjectFieldType,
  type ProjectRole,
  type ProjectRoleDefinitionEntry,
} from './types';

export const definitionReadOnlyAtom = atom(false, 'projectDefinition.readOnly');
/** Explicit loads reset widget-local drafts, even when field values are unchanged. */
export const projectDefinitionLoadVersionAtom = atom(
  0,
  'projectDefinition.loadVersion',
);
export const fieldDefaultSettingsAtom = atom<
  Record<string, Record<string, unknown>>
>({}, 'projectDefinition.defaults');

export const projectDefinitionNameAtom = atom<string>(
  '',
  'projectDefinition.name',
);

export const projectFieldsAtom = atom<ProjectField[]>(
  [],
  'projectDefinition.fields',
);

export const projectRolesAtom = atom<ProjectRole[]>(
  [],
  'projectDefinition.roles',
);

export const selectedFieldIdAtom = atom<string | null>(
  null,
  'projectDefinition.selectedFieldId',
);

/**
 * Droppable id of the project fields list. Registered as a droppable only
 * while the list is empty, so a palette drag has somewhere to land before any
 * field exists.
 */
export const PROJECT_FIELDS_DROPPABLE_ID = 'project-fields-canvas';

/** dnd-kit draggable id of a palette tile standing for a field type. */
export const projectFieldDragId = (type: ProjectFieldType) =>
  `project-field-type-${type}`;

export type ProjectFieldDragSession =
  | { source: 'palette'; type: ProjectFieldType }
  | { source: 'fields'; id: string };

export const projectFieldDragSessionAtom = atom<ProjectFieldDragSession | null>(
  null,
  'projectDefinition.fieldDragSession',
);

/**
 * Set only for a palette drop: the field the ghost lands on once the drag
 * ends. Kept around for the drop animation, which glides the ghost onto that
 * field's droppable rect. A reorder leaves it null and keeps dnd-kit's own
 * drop animation.
 */
export const projectFieldDropSessionAtom = atom<{ id: string } | null>(
  null,
  'projectDefinition.fieldDropSession',
);

export const selectedFieldAtom = computed(
  () =>
    projectFieldsAtom().find((field) => field.id === selectedFieldIdAtom()) ??
    null,
  'projectDefinition.selectedField',
);

export const definitionOutputAtom = computed(
  (): ProjectDefinitionOutput => ({
    name: projectDefinitionNameAtom(),
    fields: projectFieldsAtom().map<ProjectDefinitionEntry>((field) => {
      const entry: ProjectDefinitionEntry = {
        type: field.type,
        id: field.id,
        label: field.label,
      };

      entry.settings = { ...field.settings };

      return entry;
    }),
    roles: projectRolesAtom().map<ProjectRoleDefinitionEntry>((role) => ({
      id: role.id,
      kind: role.kind,
      name: role.name,
      slots: role.slots,
    })),
  }),
  'projectDefinition.output',
);

/**
 * Stable IDs used by more than one role. Kept as a set so both the
 * save-blocking flag and the per-row highlight read the same rule.
 */
export const duplicateRoleIdsAtom = computed(() => {
  const counts = new Map<string, number>();

  for (const role of projectRolesAtom()) {
    const name = role.id;

    if (name.length === 0) {
      continue;
    }

    counts.set(name, (counts.get(name) ?? 0) + 1);
  }

  return new Set(
    [...counts].filter(([, count]) => count > 1).map(([name]) => name),
  );
}, 'projectDefinition.duplicateRoleIds');

export const hasDuplicateRoleIdsAtom = computed(
  () => duplicateRoleIdsAtom().size > 0,
  'projectDefinition.hasDuplicateRoleIds',
);

const entryToField = (entry: ProjectDefinitionEntry): ProjectField => ({
  id: entry.id,
  type: entry.type as ProjectFieldType,
  label: entry.label,
  settings: { ...entry.settings },
});

export const loadProjectDefinition = action(
  (snapshot: ProjectDefinitionEditingData) => {
    projectDefinitionLoadVersionAtom.set((version) => version + 1);
    const fields = snapshot.fields.map(entryToField);

    projectFieldsAtom.set(fields);
    selectedFieldIdAtom.set(fields[0]?.id ?? null);
    projectDefinitionNameAtom.set(snapshot.name);
    projectRolesAtom.set(
      snapshot.roles.map((role) => ({
        id: role.id,
        kind: role.kind,
        name: role.name,
        slots: role.slots,
        required: role.required,
      })),
    );
  },
  'projectDefinition.load',
);

export const addProjectFieldAction = action(
  (type: ProjectFieldType, index?: number) => {
    const field: ProjectField = {
      id: crypto.randomUUID(),
      type,
      label: '',
      settings: { ...fieldDefaultSettingsAtom()[type] },
    };

    if (definitionReadOnlyAtom()) return field;
    projectFieldsAtom.set((fields) => {
      const insertAt =
        index === undefined ? -1 : Math.min(Math.max(index, 0), fields.length);

      if (insertAt === -1) {
        return [...fields, field];
      }

      const nextFields = [...fields];
      nextFields.splice(insertAt, 0, field);

      return nextFields;
    });
    selectedFieldIdAtom.set(field.id);

    return field;
  },
  'addProjectField',
);

export const selectProjectFieldAction = action((id: string) => {
  selectedFieldIdAtom.set(id);
}, 'selectProjectField');

export const updateProjectFieldAction = action(
  (id: string, patch: Partial<Omit<ProjectField, 'id'>>) => {
    if (definitionReadOnlyAtom()) return;
    projectFieldsAtom.set((fields) =>
      fields.map((field) => (field.id === id ? { ...field, ...patch } : field)),
    );
  },
  'updateProjectField',
);

export const removeProjectFieldAction = action((id: string) => {
  if (definitionReadOnlyAtom()) return;
  const fields = projectFieldsAtom();
  const index = fields.findIndex((field) => field.id === id);

  if (index === -1) {
    return;
  }

  const nextFields = fields.filter((field) => field.id !== id);
  projectFieldsAtom.set(nextFields);

  if (selectedFieldIdAtom() === id) {
    const neighbor = nextFields[Math.min(index, nextFields.length - 1)];
    selectedFieldIdAtom.set(neighbor?.id ?? null);
  }
}, 'removeProjectField');

export const reorderProjectFieldsAction = action(
  (activeId: string, overId: string) => {
    if (definitionReadOnlyAtom()) return;
    projectFieldsAtom.set((fields) => {
      const from = fields.findIndex((field) => field.id === activeId);
      const to = fields.findIndex((field) => field.id === overId);

      if (from === -1 || to === -1 || from === to) {
        return fields;
      }

      const nextFields = [...fields];
      const [moved] = nextFields.splice(from, 1);

      if (!moved) {
        return fields;
      }

      nextFields.splice(to, 0, moved);

      return nextFields;
    });
  },
  'reorderProjectFields',
);

export const beginProjectFieldDragAction = action(
  (session: ProjectFieldDragSession) => {
    projectFieldDropSessionAtom.set(null);
    projectFieldDragSessionAtom.set(session);
  },
  'beginProjectFieldDrag',
);

export const endProjectFieldDragAction = action((dropId: string | null) => {
  projectFieldDragSessionAtom.set(null);
  projectFieldDropSessionAtom.set(dropId ? { id: dropId } : null);
}, 'endProjectFieldDrag');

export const addProjectRoleAction = action(() => {
  if (definitionReadOnlyAtom()) return;
  const role: ProjectRole = {
    id: crypto.randomUUID(),
    kind: 'custom',
    name: '',
    slots: 1,
    required: false,
  };

  projectRolesAtom.set((roles) => [...roles, role]);
}, 'addProjectRole');

export const updateProjectRoleAction = action(
  (id: string, patch: Partial<Pick<ProjectRole, 'name' | 'slots'>>) => {
    if (definitionReadOnlyAtom()) return;
    projectRolesAtom.set((roles) =>
      roles.map((role) => {
        if (role.id !== id) {
          return role;
        }

        const next: ProjectRole = {
          ...role,
          name: patch.name ?? role.name,
        };

        if (patch.slots !== undefined) {
          next.slots = Number.isFinite(patch.slots)
            ? Math.max(1, Math.round(patch.slots))
            : 1;
        }

        return next;
      }),
    );
  },
  'updateProjectRole',
);

export const removeProjectRoleAction = action((id: string) => {
  if (definitionReadOnlyAtom()) return;
  const role = projectRolesAtom().find((item) => item.id === id);

  if (!role || role.required) {
    return;
  }

  projectRolesAtom.set((roles) => roles.filter((item) => item.id !== id));
}, 'removeProjectRole');
