// Internal widget barrel. Host consumers use the explicit module-root facade.
export {
  type ProjectDefinitionEntry,
  type ProjectDefinitionEditingData,
  type ProjectDefinitionOutput,
  type ProjectField,
  type ProjectFieldSettings,
  type ProjectFieldType,
  type ProjectRole,
  type ProjectRoleDefinitionEntry,
} from './types';

export {
  availableFieldTypesAtom,
  projectFieldIcon,
  fieldTypeLabelKeys,
  type AvailableFieldType,
} from './field-catalog';

export {
  projectFieldSettingsSchema,
  fieldSettingsSchemasAtom,
} from './project-field-settings';

export {
  PROJECT_FIELDS_DROPPABLE_ID,
  addProjectFieldAction,
  addProjectRoleAction,
  beginProjectFieldDragAction,
  definitionOutputAtom,
  duplicateRoleIdsAtom,
  endProjectFieldDragAction,
  hasDuplicateRoleIdsAtom,
  loadProjectDefinition,
  definitionReadOnlyAtom,
  fieldDefaultSettingsAtom,
  projectDefinitionNameAtom,
  projectDefinitionLoadVersionAtom,
  projectFieldDragId,
  projectFieldDragSessionAtom,
  projectFieldDropSessionAtom,
  projectFieldsAtom,
  projectRolesAtom,
  removeProjectFieldAction,
  removeProjectRoleAction,
  reorderProjectFieldsAction,
  selectProjectFieldAction,
  selectedFieldAtom,
  selectedFieldIdAtom,
  updateProjectFieldAction,
  updateProjectRoleAction,
  type ProjectFieldDragSession,
} from './project-definition-model';
