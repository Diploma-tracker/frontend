import { action } from '@reatom/core';

import {
  definitionOutputAtom,
  definitionReadOnlyAtom,
  loadProjectDefinition,
} from './editor-state';
import { configureFieldCatalog } from './field-catalog';
import { resetProjectFieldDrag } from './field-dnd';
import type {
  ProjectDefinitionEditingData,
  ProjectDefinitionOutput,
  ProjectFieldTypeDescriptor,
} from './types';

export interface ProjectDefinitionEditorConfiguration {
  readOnly: boolean;
  fieldTypes: readonly ProjectFieldTypeDescriptor[];
}

export interface ProjectDefinitionEditorSession {
  load(content: ProjectDefinitionEditingData): void;
  configure(configuration: ProjectDefinitionEditorConfiguration): void;
  collect(): ProjectDefinitionOutput;
  isReadOnly(): boolean;
  reset(): void;
}

const load = action((content: ProjectDefinitionEditingData) => {
  resetProjectFieldDrag();
  loadProjectDefinition(content);
}, 'projectDefinitionEditor.load');

/** Host boundary; widgets use internal state, not this facade. */
export const projectDefinitionEditor: ProjectDefinitionEditorSession = {
  load,
  configure: action((configuration: ProjectDefinitionEditorConfiguration) => {
    definitionReadOnlyAtom.set(configuration.readOnly);
    configureFieldCatalog(configuration.fieldTypes);
  }, 'projectDefinitionEditor.configure'),
  collect: () => structuredClone(definitionOutputAtom()),
  isReadOnly: () => definitionReadOnlyAtom(),
  reset: action(() => {
    definitionReadOnlyAtom.set(true);
    configureFieldCatalog([]);
    load({ name: '', fields: [], roles: [] });
  }, 'projectDefinitionEditor.reset'),
};
