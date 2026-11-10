import { action } from '@reatom/core';

import {
  dragSessionAtom,
  dropSessionAtom,
  formDefinition,
  formsReadOnlyAtom,
  loadDefinition,
} from './builder-state';
import { catalogAtom } from './field-catalog';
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
  load(form: FormDefinition): void;
  configure(configuration: FormBuilderConfiguration): void;
  collect(): FormDefinition;
  preview(form?: FormDefinition): FormPreviewResult;
  isReadOnly(): boolean;
  reset(): void;
}

const load = action((form: FormDefinition) => {
  dragSessionAtom.set(null);
  dropSessionAtom.set(null);
  loadDefinition(form);
}, 'formBuilder.load');

/** Host controls only the active form; the host owns its full form collection. */
export const formBuilder: FormBuilderSession = {
  load,
  configure: action((configuration: FormBuilderConfiguration) => {
    formsReadOnlyAtom.set(configuration.readOnly);
    // Preserve the catalog's identity so host effects can also read derived previews.
    catalogAtom.set(configuration.fields);
  }, 'formBuilder.configure'),
  collect: () => formDefinition(),
  preview: (form) =>
    generateFormFromDomain(form ?? formDefinition(), catalogAtom()),
  isReadOnly: () => formsReadOnlyAtom(),
  reset: action(() => {
    formsReadOnlyAtom.set(true);
    catalogAtom.set([]);
    load({ id: '', name: '', fields: [], validation_rules: [], ui: [] });
  }, 'formBuilder.reset'),
};
