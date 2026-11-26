import { action, atom, computed, isDeepEqual } from '@reatom/core';

import {
  dragSessionAtom,
  dropSessionAtom,
  formDefinition,
  formIdAtom,
  formNameAtom,
  formsReadOnlyAtom,
  layoutAtom,
  loadDefinition,
  placedFields,
  placedRules,
} from './builder-state';
import { catalogAtom } from './field-catalog';
import { sameValidationRules } from './form-content';
import { generateFormFromDomain } from './schema-generator';
import type {
  FormDefinition,
  FormPreviewResult,
  ProjectFieldDefinition,
} from './types';

export type FormBuilderConfiguration = {
  readOnly: boolean;
  fields: readonly ProjectFieldDefinition[];
};

export interface FormBuilderSession {
  load(form: FormDefinition, saved?: FormDefinition | null): void;
  configure(configuration: FormBuilderConfiguration): void;
  collect(): FormDefinition;
  hasChanges(): boolean;
  preview(form?: FormDefinition): FormPreviewResult;
  isReadOnly(): boolean;
  reset(): void;
}

const load = action((form: FormDefinition, saved?: FormDefinition | null) => {
  dragSessionAtom.set(null);
  dropSessionAtom.set(null);
  loadDefinition(form);
  // The host can reopen local edits while retaining the server-saved baseline.
  savedFormAtom.set(
    structuredClone(saved === undefined ? formDefinition() : saved),
  );
}, 'formBuilder.load');

const savedFormAtom = atom<FormDefinition | null>(
  {
    id: '',
    name: '',
    fields: [],
    validation_rules: [],
    ui: [],
  },
  'formBuilder.saved',
);
const fieldsChanged = computed(
  () => !isDeepEqual(placedFields(), savedFormAtom()?.fields ?? []),
  'formBuilder.fieldsChanged',
);
const layoutChanged = computed(
  () => !isDeepEqual(layoutAtom(), savedFormAtom()?.ui ?? []),
  'formBuilder.layoutChanged',
);
const rulesChanged = computed(
  () =>
    !sameValidationRules(
      placedRules(),
      savedFormAtom()?.validation_rules ?? [],
    ),
  'formBuilder.rulesChanged',
);
const hasChanges = computed(() => {
  const saved = savedFormAtom();
  return (
    saved === null ||
    formIdAtom() !== saved.id ||
    formNameAtom() !== saved.name ||
    fieldsChanged() ||
    layoutChanged() ||
    rulesChanged()
  );
}, 'formBuilder.hasChanges');

/** Host controls only the active form; the host owns its full form collection. */
export const formBuilder: FormBuilderSession = {
  load,
  configure: action((configuration: FormBuilderConfiguration) => {
    formsReadOnlyAtom.set(configuration.readOnly);
    // Preserve the catalog's identity so host effects can also read derived previews.
    catalogAtom.set(configuration.fields);
  }, 'formBuilder.configure'),
  collect: () => formDefinition(),
  hasChanges,
  preview: (form) =>
    generateFormFromDomain(form ?? formDefinition(), catalogAtom()),
  isReadOnly: () => formsReadOnlyAtom(),
  reset: action(() => {
    formsReadOnlyAtom.set(true);
    catalogAtom.set([]);
    load({ id: '', name: '', fields: [], validation_rules: [], ui: [] });
  }, 'formBuilder.reset'),
};
