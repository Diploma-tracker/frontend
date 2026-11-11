import type { JsonSchema } from '@jsonforms/core';
import { action } from '@reatom/core';

import {
  type AvailableFieldType,
  availableFieldTypesAtom,
} from './field-catalog';
import {
  definitionOutputAtom,
  definitionReadOnlyAtom,
  fieldDefaultSettingsAtom,
  loadProjectDefinition,
  projectFieldDragSessionAtom,
  projectFieldDropSessionAtom,
} from './project-definition-model';
import { fieldSettingsSchemasAtom } from './project-field-settings';
import type {
  ProjectDefinitionEditingData,
  ProjectDefinitionOutput,
  ProjectFieldSettings,
} from './types';

export interface ProjectDefinitionEditorConfiguration {
  readOnly: boolean;
  settingsSchemas: Record<string, JsonSchema | null>;
  defaultSettings: Record<string, ProjectFieldSettings>;
  fieldTypes: readonly AvailableFieldType[];
}

export interface ProjectDefinitionEditorSession {
  load(content: ProjectDefinitionEditingData): void;
  configure(configuration: ProjectDefinitionEditorConfiguration): void;
  collect(): ProjectDefinitionOutput;
  isReadOnly(): boolean;
  reset(): void;
}

const load = action((content: ProjectDefinitionEditingData) => {
  projectFieldDragSessionAtom.set(null);
  projectFieldDropSessionAtom.set(null);
  loadProjectDefinition(content);
}, 'projectDefinitionEditor.load');

/** Host boundary; widgets use internal state, not this facade. */
export const projectDefinitionEditor: ProjectDefinitionEditorSession = {
  load,
  configure: action((configuration: ProjectDefinitionEditorConfiguration) => {
    definitionReadOnlyAtom.set(configuration.readOnly);
    fieldSettingsSchemasAtom.set(configuration.settingsSchemas);
    fieldDefaultSettingsAtom.set(configuration.defaultSettings);
    availableFieldTypesAtom.set(configuration.fieldTypes);
  }, 'projectDefinitionEditor.configure'),
  collect: () => definitionOutputAtom(),
  isReadOnly: () => definitionReadOnlyAtom(),
  reset: action(() => {
    definitionReadOnlyAtom.set(true);
    fieldSettingsSchemasAtom.set({});
    fieldDefaultSettingsAtom.set({});
    availableFieldTypesAtom.set([]);
    load({ name: '', fields: [], roles: [] });
  }, 'projectDefinitionEditor.reset'),
};
