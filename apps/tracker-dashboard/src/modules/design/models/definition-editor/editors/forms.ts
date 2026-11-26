import {
  type FormDefinition,
  formBuilder,
  sameFormContent,
} from '@/modules/forms';
import { action, atom, computed, effect } from '@reatom/core';

import { formFieldCatalogAtom } from './project-definition';

export const bindFormEditor = (readOnly: () => boolean) =>
  effect(() => {
    formBuilder.configure({
      readOnly: readOnly(),
      fields: formFieldCatalogAtom(),
    });
  }, 'design.formInputs');

/** Snapshots of all local forms; the open builder owns the active form's edits. */
const formsAtom = atom<ReturnType<typeof createFormEntry>[]>(
  [],
  'design.forms',
);
const savedFormIdsAtom = atom<string[]>([], 'design.forms.savedIds');
export const selectedFormIdAtom = atom<string | null>(
  null,
  'design.forms.selected',
);
export const formSearchAtom = atom('', 'design.forms.search');

/** Each closed form has independently cached change detection. */
function createFormEntry(form: FormDefinition, saved: FormDefinition | null) {
  const content = atom(structuredClone(form), `design.form.${form.id}.content`);
  const baseline = structuredClone(saved);
  const hasChanges = computed(
    () => baseline === null || !sameFormContent(content(), baseline),
    `design.form.${form.id}.hasChanges`,
  );
  return { id: form.id, content, saved: baseline, hasChanges };
}

export const formsHaveChanges = computed(() => {
  const entries = formsAtom();
  const savedIds = savedFormIdsAtom();
  if (
    entries.length !== savedIds.length ||
    entries.some((entry, index) => entry.id !== savedIds[index])
  )
    return true;

  const selected = selectedFormIdAtom();
  return entries.some((entry) =>
    entry.id === selected ? formBuilder.hasChanges() : entry.hasChanges(),
  );
}, 'design.forms.hasChanges');

/** Include live edits without committing them or mutating the collection. */
export const collectDesignForms = (): FormDefinition[] => {
  const selected = selectedFormIdAtom();
  const live = selected ? formBuilder.collect() : null;
  return formsAtom().map((entry) =>
    entry.id === selected && live ? live : entry.content(),
  );
};

export const filteredFormsAtom = computed(() => {
  const query = formSearchAtom().trim().toLocaleLowerCase();
  return collectDesignForms().filter((form) =>
    form.name.toLocaleLowerCase().includes(query),
  );
}, 'design.forms.filtered');

const snapshotCurrent = (): void => {
  const selected = selectedFormIdAtom();
  if (!selected) return;
  const entry = formsAtom().find((entry) => entry.id === selected);
  entry?.content.set(formBuilder.collect());
};

export const openDesignForm = action((id: string) => {
  if (selectedFormIdAtom() === id) return;
  const entry = formsAtom().find((item) => item.id === id);
  if (!entry) return;
  snapshotCurrent();
  formBuilder.load(entry.content(), entry.saved);
  selectedFormIdAtom.set(id);
}, 'design.forms.open');

export const createDesignForm = action(() => {
  if (formBuilder.isReadOnly()) return;
  const form: FormDefinition = {
    id: crypto.randomUUID(),
    name: '',
    fields: [],
    validation_rules: [],
    ui: [],
  };
  formsAtom.set((forms) => [...forms, createFormEntry(form, null)]);
  openDesignForm(form.id);
}, 'design.forms.create');

export const closeDesignForm = action(() => {
  snapshotCurrent();
  selectedFormIdAtom.set(null);
}, 'design.forms.close');

export const loadDesignForms = (forms: FormDefinition[]): void => {
  selectedFormIdAtom.set(null);
  savedFormIdsAtom.set(forms.map((form) => form.id));
  formsAtom.set(forms.map((form) => createFormEntry(form, form)));
  formSearchAtom.set('');
  formBuilder.load({
    id: '',
    name: '',
    fields: [],
    validation_rules: [],
    ui: [],
  });
};

export const removeDesignForm = action((id: string) => {
  if (formBuilder.isReadOnly()) return;
  if (selectedFormIdAtom() === id) {
    selectedFormIdAtom.set(null);
    formBuilder.load({
      id: '',
      name: '',
      fields: [],
      validation_rules: [],
      ui: [],
    });
  }
  formsAtom.set((forms) => forms.filter((form) => form.id !== id));
}, 'design.forms.remove');
