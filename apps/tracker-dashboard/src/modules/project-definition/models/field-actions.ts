import { action, isDeepEqual } from '@reatom/core';

import {
  definitionReadOnlyAtom,
  projectFieldsAtom,
  selectedFieldIdAtom,
} from './editor-state';
import { getProjectFieldType } from './field-catalog';
import type { ProjectField, ProjectFieldType } from './types';

/** Build a detached field without inserting it or changing selection. */
export const createProjectField = (
  type: ProjectFieldType,
): ProjectField | null => {
  const descriptor = getProjectFieldType(type);
  if (
    definitionReadOnlyAtom() ||
    !descriptor ||
    descriptor.defaultSettings == null
  )
    return null;
  return {
    id: crypto.randomUUID(),
    type,
    label: '',
    settings: structuredClone(descriptor.defaultSettings),
  };
};

/** Place an existing field, preserving its UUID and owning a copy of its settings. */
export const addProjectFieldAction = action(
  (field: ProjectField, index?: number): ProjectField | null => {
    const descriptor = getProjectFieldType(field.type);
    if (
      definitionReadOnlyAtom() ||
      !descriptor ||
      descriptor.defaultSettings == null ||
      projectFieldsAtom().some((entry) => entry.id === field.id)
    )
      return null;

    const placed = { ...field, settings: structuredClone(field.settings) };
    projectFieldsAtom.set((fields) => {
      const next = [...fields];
      const position =
        index === undefined || !Number.isFinite(index)
          ? fields.length
          : Math.min(Math.max(Math.trunc(index), 0), fields.length);
      next.splice(position, 0, placed);
      return next;
    });
    selectedFieldIdAtom.set(placed.id);

    // A caller must not acquire a mutable reference to the inserted settings.
    return { ...placed, settings: structuredClone(placed.settings) };
  },
  'addProjectField',
);

export const selectProjectFieldAction = action((id: string) => {
  if (projectFieldsAtom().some((field) => field.id === id))
    selectedFieldIdAtom.set(id);
}, 'selectProjectField');

export const updateProjectFieldAction = action(
  (id: string, patch: Partial<Pick<ProjectField, 'label' | 'settings'>>) => {
    if (definitionReadOnlyAtom()) return;

    const fields = projectFieldsAtom();
    const index = fields.findIndex((field) => field.id === id);
    const field = fields[index];

    if (!field) return;

    const label = patch.label ?? field.label;
    const settings = patch.settings ?? field.settings;

    if (label === field.label && isDeepEqual(settings, field.settings)) return;

    const next = [...fields];
    next[index] = {
      ...field,
      label,
      settings:
        settings === field.settings ? settings : structuredClone(settings),
    };
    projectFieldsAtom.set(next);
  },
  'updateProjectField',
);

export const removeProjectFieldAction = action((id: string) => {
  if (definitionReadOnlyAtom()) return;

  const fields = projectFieldsAtom();
  const index = fields.findIndex((field) => field.id === id);

  if (index === -1) return;

  const next = fields.filter((field) => field.id !== id);
  projectFieldsAtom.set(next);

  if (selectedFieldIdAtom() === id)
    selectedFieldIdAtom.set(next[Math.min(index, next.length - 1)]?.id ?? null);
}, 'removeProjectField');

export const reorderProjectFieldsAction = action(
  (activeId: string, overId: string) => {
    if (definitionReadOnlyAtom()) return;

    const fields = projectFieldsAtom();
    const from = fields.findIndex((field) => field.id === activeId);
    const to = fields.findIndex((field) => field.id === overId);

    if (from === -1 || to === -1 || from === to) return;

    const next = [...fields];
    const [field] = next.splice(from, 1);

    if (!field) return;

    next.splice(to, 0, field);
    projectFieldsAtom.set(next);
  },
  'reorderProjectFields',
);
