import { type FormDefinition } from '@/modules/forms';
import type {
  ProjectDefinitionEditingData,
  ProjectDefinitionOutput,
} from '@/modules/project-definition';

import type {
  ProjectDefinitionDraftContentInput,
  ProjectDefinitionSnapshotDTO,
} from '@repo/api/project-definition/model';

export const definitionFromSnapshot = (
  snapshot: ProjectDefinitionSnapshotDTO,
): ProjectDefinitionEditingData => ({
  name: snapshot.name,
  fields: snapshot.fields.map((field) => ({
    id: field.id,
    label: field.label,
    type: field.type.name,
    settings: field.type.settings,
  })),
  roles: snapshot.roles,
});

export const formsFromSnapshot = (
  snapshot: ProjectDefinitionSnapshotDTO,
): FormDefinition[] =>
  snapshot.forms.map(
    (form): FormDefinition => ({
      id: form.id,
      name: form.name,
      ui: form.layout,
      fields: form.fields.map((field) => ({ ...field })),
      validation_rules: form.validation_rules.map((rule) => {
        if (rule.kind !== 'one_of_required')
          throw new Error('Unsupported form validation rule');
        return {
          id: crypto.randomUUID(),
          type: rule.kind,
          field_ids: rule.field_ids,
        };
      }),
    }),
  );

/** Synchronous part used for dirty tracking; schemas and UI-only IDs never persist. */
export const contentFromEditors = (
  xml: string,
  definition: ProjectDefinitionOutput,
  forms: FormDefinition[],
): ProjectDefinitionDraftContentInput => {
  return {
    name: definition.name,
    bpmn_xml: xml,
    fields: definition.fields.map((field) => ({
      id: field.id,
      label: field.label,
      type_name: field.type,
      settings: field.settings,
    })),
    roles: definition.roles,
    forms: forms.map((form) => ({
      id: form.id,
      name: form.name,
      fields: form.fields.map(({ field_id, label, required }) => ({
        field_id,
        label,
        required,
      })),
      validation_rules: form.validation_rules.map((rule) => ({
        kind: rule.type,
        field_ids: rule.field_ids,
      })),
      layout: form.ui,
    })),
  };
};
