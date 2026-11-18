// Internal widget barrel. Host consumers use the explicit module-root facade.
export type {
  ProjectDefinitionEntry,
  ProjectDefinitionEditingData,
  ProjectDefinitionOutput,
  ProjectField,
  ProjectFieldSettings,
  ProjectFieldType,
  ProjectFieldTypeDescriptor,
  ProjectRole,
  ProjectRoleDefinitionEntry,
} from './types';
export * from './editor-state';
export * from './field-actions';
export * from './role-actions';
export * from './field-dnd';
export { fieldCatalogAtom, getProjectFieldType } from './field-catalog';
