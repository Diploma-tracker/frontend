import {
  type FieldKind,
  type ProjectFieldDefinition,
  type ProjectFieldSchema,
} from '@/modules/forms';
import {
  type ProjectDefinitionEditorConfiguration,
  projectDefinitionEditor,
  projectFieldIcon,
} from '@/modules/project-definition';
import type { JsonSchema } from '@jsonforms/core';
import {
  action,
  computed,
  effect,
  isDeepEqual,
  sleep,
  withAsyncData,
  withMemo,
  wrap,
} from '@reatom/core';

import {
  getAllAvailableFieldsTypes,
  previewProjectFields,
} from '@repo/api/project-definition';

export const roleChoices = computed(
  () => projectDefinitionEditor.roles().map(({ id, name }) => ({ id, name })),
  'design.definition.roleChoices',
).extend(withMemo(isDeepEqual));

export const previewErrorAtom = computed(
  () => refreshFieldPreviews.error() !== undefined,
  'design.previewError',
);

export const bindDefinitionEditor = (readOnly: () => boolean) =>
  effect(() => {
    projectDefinitionEditor.configure({
      readOnly: readOnly(),
      fieldTypes: definitionFieldTypesAtom(),
    });
  }, 'design.definitionInputs');

export const loadEditorCatalog = action(
  async (): Promise<ProjectDefinitionEditorConfiguration['fieldTypes']> => {
    const response = await wrap(getAllAvailableFieldsTypes());
    if (!response.ok) throw new Error('Field type catalog failed');
    return response.data.fields.map((field) => ({
      type: field.name,
      icon: field.icon,
      settingsSchema: (field.settings_schema ?? null) as JsonSchema | null,
      defaultSettings: field.default_settings,
    }));
  },
  'design.loadEditorCatalog',
).extend(
  withAsyncData({
    initState: [] as ProjectDefinitionEditorConfiguration['fieldTypes'],
  }),
);

export const definitionFieldTypesAtom = loadEditorCatalog.data;

const previewInputs = computed(
  () =>
    projectDefinitionEditor
      .collect()
      .fields.filter((field) => field.type.trim() !== ''),
  'design.previewInputs.fields',
).extend(withMemo(isDeepEqual));

export const refreshFieldPreviews = action(
  async (): Promise<ProjectFieldDefinition[]> => {
    const fields = previewInputs();
    if (fields.length === 0) return [];

    await wrap(sleep(300));
    const response = await wrap(
      previewProjectFields({
        fields: fields.map(({ id, type, settings }) => ({
          id,
          type_name: type,
          settings,
        })),
      }),
    );
    if (!response.ok) throw new Error('Field preview failed');

    return fields.flatMap((field) => {
      const preview = response.data.fields.find((item) => item.id === field.id);
      if (!preview) return [];
      const type = definitionFieldTypesAtom().find(
        (item) => item.type === field.type,
      );
      return [
        {
          id: field.id,
          label: field.label,
          kind: preview.kind as FieldKind,
          schema: preview.schema as ProjectFieldSchema,
          icon: type ? projectFieldIcon(type.icon) : undefined,
        },
      ];
    });
  },
  'design.refreshFieldPreviews',
).extend(withAsyncData({ initState: [] as ProjectFieldDefinition[] }));

export const formFieldCatalogAtom = refreshFieldPreviews.data;

/** Preview scheduling belongs to the session, not a mounted React workspace. */
export const bindFieldPreviews = (hasDraft: () => boolean) =>
  effect(() => {
    if (!hasDraft()) return;
    previewInputs();
    void refreshFieldPreviews().catch(() => {
      // Reatom exposes request errors and ignores cancelled previews.
    });
  }, 'design.previewInputs');

export const resetEditorCatalog = (): void => {
  loadEditorCatalog.abort();
  loadEditorCatalog.error.set(undefined);
  loadEditorCatalog.data.reset();
  refreshFieldPreviews.abort();
  refreshFieldPreviews.error.set(undefined);
  refreshFieldPreviews.data.reset();
};
