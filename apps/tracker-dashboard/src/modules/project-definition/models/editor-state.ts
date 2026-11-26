import { action, atom, computed, isDeepEqual } from '@reatom/core';

import type {
  ProjectDefinitionEditingData,
  ProjectDefinitionEntry,
  ProjectDefinitionOutput,
  ProjectField,
  ProjectRole,
  ProjectRoleDefinitionEntry,
} from './types';

export const definitionReadOnlyAtom = atom(true, 'projectDefinition.readOnly');
export const projectDefinitionLoadVersionAtom = atom(
  0,
  'projectDefinition.loadVersion',
);
export const projectDefinitionNameAtom = atom('', 'projectDefinition.name');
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
export const selectedFieldAtom = computed(
  () =>
    projectFieldsAtom().find((field) => field.id === selectedFieldIdAtom()) ??
    null,
  'projectDefinition.selectedField',
);

// Derive branches independently so field edits don't rebuild writable roles.
const fieldsOutput = computed(
  () =>
    projectFieldsAtom().map<ProjectDefinitionEntry>(
      ({ id, type, label, settings }) => ({ id, type, label, settings }),
    ),
  'projectDefinition.fieldsOutput',
);
export const rolesOutput = computed(
  () =>
    projectRolesAtom().map<ProjectRoleDefinitionEntry>(
      ({ id, kind, name, slots }) => ({ id, kind, name, slots }),
    ),
  'projectDefinition.rolesOutput',
);
export const definitionOutputAtom = computed<ProjectDefinitionOutput>(
  () => ({
    name: projectDefinitionNameAtom(),
    fields: fieldsOutput(),
    roles: rolesOutput(),
  }),
  'projectDefinition.output',
);

const savedDefinitionAtom = atom<ProjectDefinitionOutput | null>(
  null,
  'projectDefinition.saved',
);
const fieldsChanged = computed(
  () => !isDeepEqual(fieldsOutput(), savedDefinitionAtom()?.fields ?? []),
  'projectDefinition.fieldsChanged',
);
const rolesChanged = computed(
  () => !isDeepEqual(rolesOutput(), savedDefinitionAtom()?.roles ?? []),
  'projectDefinition.rolesChanged',
);
export const definitionHasChanges = computed(
  () =>
    projectDefinitionNameAtom() !== (savedDefinitionAtom()?.name ?? '') ||
    fieldsChanged() ||
    rolesChanged(),
  'projectDefinition.hasChanges',
);

export const setProjectDefinitionNameAction = action((name: string) => {
  if (!definitionReadOnlyAtom()) projectDefinitionNameAtom.set(name);
}, 'projectDefinition.setName');

export const loadProjectDefinition = action(
  (snapshot: ProjectDefinitionEditingData) => {
    const fields = snapshot.fields.map<ProjectField>(
      ({ id, type, label, settings }) => ({
        id,
        type,
        label,
        settings: structuredClone(settings ?? {}),
      }),
    );
    projectDefinitionLoadVersionAtom.set((version) => version + 1);
    projectDefinitionNameAtom.set(snapshot.name);
    projectFieldsAtom.set(fields);
    projectRolesAtom.set(snapshot.roles.map((role) => ({ ...role })));
    selectedFieldIdAtom.set(fields[0]?.id ?? null);
    savedDefinitionAtom.set(structuredClone(definitionOutputAtom()));
  },
  'projectDefinition.load',
);
