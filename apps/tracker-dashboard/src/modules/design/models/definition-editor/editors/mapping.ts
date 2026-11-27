import { type FormDefinition } from '@/modules/forms';
import type {
  ProjectDefinitionEditingData,
  ProjectDefinitionOutput,
} from '@/modules/project-definition';

import type {
  ProjectDefinitionDraftContentInput,
  ProjectDefinitionSnapshotDTO,
} from '@repo/api/model';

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
      fields: form.fields.map(({ fieldId, label, required }) => ({
        field_id: fieldId,
        label,
        required,
      })),
      validation_rules: form.validationRules.map((rule) => {
        if (rule.kind !== 'one_of_required')
          throw new Error('Unsupported form validation rule');
        return {
          id: crypto.randomUUID(),
          type: rule.kind,
          field_ids: rule.fieldIds,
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
    bpmnXml: xml,
    fields: definition.fields.map((field) => ({
      id: field.id,
      label: field.label,
      typeName: field.type,
      settings: field.settings,
    })),
    roles: definition.roles,
    forms: forms.map((form) => ({
      id: form.id,
      name: form.name,
      fields: form.fields.map(({ field_id, label, required }) => ({
        fieldId: field_id,
        label,
        required,
      })),
      validationRules: form.validation_rules.map((rule) => ({
        kind: rule.type,
        fieldIds: rule.field_ids,
      })),
      layout: form.ui,
    })),
  };
};
