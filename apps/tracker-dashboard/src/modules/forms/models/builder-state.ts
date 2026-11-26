import { createAtomsWithCommit } from '@/shared/model/transaction';
import { action, atom, computed } from '@reatom/core';

import { catalogAtom } from './field-catalog';
import {
  type AddTarget,
  placeInLayout,
  removeFromLayout,
  sameLayout,
} from './layout';
import { generateFormFromDomain } from './schema-generator';
import type {
  FormDefinition,
  FormField,
  ProjectFieldDefinition,
  RowLayout,
  ValidationRule,
} from './types';

export type DragSession = {
  source: 'palette' | 'canvas';
  name: string;
};

// ---------------------------------------------------------------------------
// Atoms
// ---------------------------------------------------------------------------

export const fieldsAtom = atom<FormField[]>([], 'formBuilder.fields').extend(
  (target) => ({
    get: (id: string) => target().find((item) => item.field_id === id) ?? null,
    has: (id: string) => !!target().find((item) => item.field_id === id),
  }),
);
export const layoutAtom = atom<RowLayout>([], 'formBuilder.layout');
export const selectedFieldNameAtom = atom<string | null>(
  null,
  'formBuilder.selectedFieldName',
);

export const dragSessionAtom = atom<DragSession | null>(
  null,
  'formBuilder.dragSession',
);

export const dropSessionAtom = atom<DragSession | null>(
  null,
  'formBuilder.dropSession',
);

export const formIdAtom = atom<string>('', 'formBuilder.formId');
export const formsReadOnlyAtom = atom(false, 'forms.readOnly');
export const formNameAtom = atom<string>('', 'formBuilder.formName');
export const rulesAtom = atom<ValidationRule[]>([], 'formBuilder.rules');
export const previewDataAtom = atom<Record<string, unknown>>(
  {},
  'formBuilder.previewData',
);

// ---------------------------------------------------------------------------
// Transactional commit / rollback
// ---------------------------------------------------------------------------

export const createRuleId = (): string => globalThis.crypto.randomUUID();

const [, commitBuilderState, rollbackBuilderState] = createAtomsWithCommit(
  layoutAtom,
  fieldsAtom,
  rulesAtom,
  formNameAtom,
);

export const rollback = rollbackBuilderState;

/**
 * A field that is not in the layout does not survive a commit: dragging a
 * field out of the canvas merely unplaces it, and this is what actually drops
 * it — along with its selection and every rule it took part in.
 */
const pruneUnplacedFields = (): void => {
  const placedNames = new Set(layoutAtom().flat());
  const unplacedNames = fieldsAtom()
    .filter((field) => !placedNames.has(field.field_id))
    .map((field) => field.field_id);

  if (unplacedNames.length === 0) return;

  fieldsAtom.set((fields) =>
    fields.filter((field) => !unplacedNames.includes(field.field_id)),
  );
  rulesAtom.set((rules) =>
    rules
      .map((rule) => ({
        ...rule,
        field_ids: rule.field_ids.filter(
          (name) => !unplacedNames.includes(name),
        ),
      }))
      .filter((rule) => rule.field_ids.length >= 2),
  );
  selectedFieldNameAtom.set((selected) =>
    selected && unplacedNames.includes(selected) ? null : selected,
  );
};

export const commit = (): void => {
  pruneUnplacedFields();
  commitBuilderState();
};

export const loadDefinition = action((definition: FormDefinition) => {
  formIdAtom.set(definition.id);
  formNameAtom.set(definition.name);
  fieldsAtom.set(definition.fields);
  layoutAtom.set(definition.ui);
  rulesAtom.set(definition.validation_rules);
  selectedFieldNameAtom.set(null);
  previewDataAtom.set({});
  commit();
}, 'formBuilder.loadDefinition');

// ---------------------------------------------------------------------------
// Field actions
// ---------------------------------------------------------------------------

export const createFormFieldFromDefinition = (
  definition: ProjectFieldDefinition,
): FormField => ({
  field_id: definition.id,
  label: definition.label,
  required: false,
});

/**
 * Adds a field reference. A definition field can be placed at most once; adding it again is a
 * no-op returning the field already on the canvas.
 */
export const addField = (field: FormField): FormField => {
  if (formsReadOnlyAtom()) return field;
  const existing = fieldsAtom().find(
    (item) => item.field_id === field.field_id,
  );
  if (existing) {
    return existing;
  }

  const instance: FormField = { ...field };

  fieldsAtom.set((current) => [...current, instance]);
  return instance;
};

export const placeField = (
  field: FormField,
  target: AddTarget = { kind: 'addNewRowInBottom' },
): FormField => {
  if (formsReadOnlyAtom()) return field;
  const instance = addField(field);
  layoutAtom.set((current) =>
    placeInLayout(current, instance.field_id, target),
  );
  selectedFieldNameAtom.set(instance.field_id);
  return instance;
};

/**
 * Moves an existing field by removing it from the layout and adding it at
 * `target`.
 */
export const moveField = (
  name: string,
  target: AddTarget = { kind: 'addNewRowInBottom' },
): void => {
  if (formsReadOnlyAtom()) return;
  layoutAtom.set((layout) => {
    const next = placeInLayout(removeFromLayout(layout, name), name, target);

    return sameLayout(layout, next) ? layout : next;
  });
};

export const unplaceField = (name: string): void => {
  if (formsReadOnlyAtom()) return;
  layoutAtom.set((layout) => {
    const next = removeFromLayout(layout, name);

    return sameLayout(layout, next) ? layout : next;
  });
};

/** Removes a field (from fields, layout, rules) for good. */
export const removeField = (name: string): void => {
  if (formsReadOnlyAtom()) return;
  fieldsAtom.set((current) =>
    current.filter((field) => field.field_id !== name),
  );
  layoutAtom.set((current) => removeFromLayout(current, name));
  rulesAtom.set((current) =>
    current
      .map((rule) => ({
        ...rule,
        field_ids: rule.field_ids.filter((id) => id !== name),
      }))
      .filter((rule) => rule.field_ids.length >= 2),
  );
  selectedFieldNameAtom.set((selected) =>
    selected === name ? null : selected,
  );
};

export const updateFieldProps = (
  name: string,
  patch: Partial<FormField>,
): void => {
  if (formsReadOnlyAtom()) return;
  fieldsAtom.set((current) =>
    current.map((field) =>
      field.field_id === name
        ? { ...field, ...patch, field_id: field.field_id }
        : field,
    ),
  );
};

// ---------------------------------------------------------------------------
// Selection & tabs
// ---------------------------------------------------------------------------

export const selectField = (name: string | null): void => {
  selectedFieldNameAtom.set(name);
};

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

export const addRule = (rule: ValidationRule): void => {
  if (formsReadOnlyAtom()) return;
  rulesAtom.set((current) => [...current, rule]);
};

export const removeRule = (ruleId: string): void => {
  if (formsReadOnlyAtom()) return;
  rulesAtom.set((current) => current.filter((rule) => rule.id !== ruleId));
};

// ---------------------------------------------------------------------------
// Derived output
// ---------------------------------------------------------------------------

const placedFieldIds = computed(
  () => new Set(layoutAtom().flat()),
  'formBuilder.placedFieldIds',
);
export const placedFields = computed(
  () => fieldsAtom().filter((field) => placedFieldIds().has(field.field_id)),
  'formBuilder.placedFields',
);
export const placedRules = computed(() => {
  const placed = placedFieldIds();
  const unplaced = new Set(
    fieldsAtom()
      .filter((field) => !placed.has(field.field_id))
      .map((field) => field.field_id),
  );
  return unplaced.size
    ? rulesAtom()
        .map((rule) => ({
          ...rule,
          field_ids: rule.field_ids.filter((id) => !unplaced.has(id)),
        }))
        .filter((rule) => rule.field_ids.length >= 2)
    : rulesAtom();
}, 'formBuilder.placedRules');

/** Collect live editing data with the same unplacement semantics as local Apply. */
export const collectFormData = (): FormDefinition => ({
  id: formIdAtom(),
  name: formNameAtom(),
  fields: placedFields(),
  validation_rules: placedRules(),
  ui: layoutAtom(),
});

export const formDefinition = computed<FormDefinition>(
  () => collectFormData(),
  'formBuilder.formDefinition',
);

/**
 * JSON Schema + uiSchema для поточної конфігурації білдера. Будується з
 * Plain `formDefinition` + `catalogAtom` (ProjectFieldDefinition.schema надходить з
 * бекенду), а uiSchema — з `layoutAtom` (кожен рядок → HorizontalLayout).
 */
export const builderOutput = computed(
  () => generateFormFromDomain(formDefinition(), catalogAtom()),
  'formBuilder.output',
);

/**
 * Каталог без типів, чиї поля вже розміщені у формі. Кожен тип можна додати
 * щонайбільше один раз (`addField` не дедуплікує через суфікс), тож палітра
 * показує лише ще не використані типи.
 */
export const availableFieldsAtom = computed(() => {
  const placedIds = new Set(fieldsAtom().map((field) => field.field_id));
  return catalogAtom().filter((field) => !placedIds.has(field.id));
}, 'formBuilder.availableFields');
