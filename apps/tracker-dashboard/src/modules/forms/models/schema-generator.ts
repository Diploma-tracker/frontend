import type { JsonSchema, Layout, UISchemaElement } from '@jsonforms/core';

import type {
  FormDefinition,
  FormField,
  FormPreviewResult,
  ProjectFieldDefinition,
  RowLayout,
  ValidationRule,
} from './types';

/**
 * Будує JSON Schema з ProjectFieldDefinition (довідник схем) + FormField
 * (поля форми) + правила крос-польової валідації.
 *
 * Крос-польове правило `{ field_ids: [a, b, c] }` генерує
 * `anyOf: [{ required: [a] }, { required: [b] }, { required: [c] }]` —
 * «хоча б одне з полів заповнене», що відповідає `OneOfRequired.is_broken` на бекенді.
 */
const generateJsonSchema = (
  formFields: FormField[],
  rules: ValidationRule[],
  catalog: ReadonlyMap<string, ProjectFieldDefinition>,
): JsonSchema => {
  const properties: Record<string, JsonSchema> = {};
  const required: string[] = [];

  for (const field of formFields) {
    const schema = catalog.get(field.field_id)?.schema;
    if (schema) {
      properties[field.field_id] = schema;
    }
    if (field.required) {
      required.push(field.field_id);
    }
  }

  const existingIds = new Set(formFields.map((f) => f.field_id));
  const anyOf = rules
    .filter((rule) => rule.type === 'one_of_required')
    .flatMap((rule) => {
      const names = rule.field_ids.filter((id) => existingIds.has(id));
      if (names.length < 2) return [];
      return names.map((name) => ({ required: [name] }));
    });

  // JSONForms exposes a union of schema drafts; catalog fragments use that same union.
  const schema = { type: 'object', properties } as JsonSchema;
  if (required.length > 0) schema.required = required;
  if (anyOf.length > 0) schema.anyOf = anyOf;
  return schema;
};

/**
 * Будує uiSchema для JsonForms з розкладки: кожен рядок → HorizontalLayout
 * з Controls для полів у цьому рядку. Увесь форму — VerticalLayout над рядками.
 *
 * Rendering hints (e.g. the file control) come from the backend-provided
 * `kind`, never from guessing keywords in the JSON Schema.
 */
const generateUiSchema = (
  layout: RowLayout,
  formFields: FormField[],
  catalog: ReadonlyMap<string, ProjectFieldDefinition>,
): Layout => {
  const fieldsById = new Map(formFields.map((f) => [f.field_id, f]));

  const elements: UISchemaElement[] = layout.flatMap((row) => {
    const controls = row
      .map((id) => fieldsById.get(id))
      .filter((field): field is FormField => Boolean(field))
      .map((field): UISchemaElement => {
        const kind = catalog.get(field.field_id)?.kind;
        return {
          type: 'Control',
          scope: `#/properties/${field.field_id}`,
          label: field.label,
          options: {
            ...(field.placeholder ? { placeholder: field.placeholder } : {}),
            ...(kind === 'file' ? { file: true } : {}),
          },
        };
      });

    if (controls.length === 0) {
      return [];
    }
    return [{ type: 'HorizontalLayout', elements: controls }];
  });

  return { type: 'VerticalLayout', elements };
};

/**
 * Join form references with the current catalog only at preview generation time.
 * No partial schemas or controls are produced while any reference is unresolved.
 */
export const generateFormFromDomain = (
  form: FormDefinition,
  fields: readonly ProjectFieldDefinition[],
): FormPreviewResult => {
  const catalog = new Map(fields.map((field) => [field.id, field]));
  const references = new Set([
    ...form.fields.map((field) => field.field_id),
    ...form.ui.flat(),
  ]);
  const formIds = new Set(form.fields.map((field) => field.field_id));
  const fieldIds = [...references].filter(
    (id) => !formIds.has(id) || catalog.get(id)?.schema == null,
  );
  if (fieldIds.length) return { status: 'unavailable', fieldIds };
  const schema = generateJsonSchema(
    form.fields,
    form.validation_rules,
    catalog,
  );
  const uischema = generateUiSchema(form.ui, form.fields, catalog);
  return { status: 'ready', schema, uischema };
};
