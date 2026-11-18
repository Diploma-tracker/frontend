import type { JsonSchema } from '@jsonforms/core';

import type {
  ProjectFieldIcon,
  ProjectRoleKind,
} from '@repo/api/project-definition/model';

export type ProjectFieldType = string;

/**
 * Type-specific field settings. The shape is driven by the field type's JSON
 * Schema (`projectFieldSettingsSchema`), so it stays generic here and the
 * editor renders the matching controls from the schema alone.
 */
export type ProjectFieldSettings = Record<string, unknown>;

export interface ProjectFieldTypeDescriptor {
  type: ProjectFieldType;
  icon: ProjectFieldIcon;
  /** Null can legitimately mean the type has no editable settings. */
  settingsSchema: JsonSchema | null;
  /** Null means unavailable; {} is a valid default. */
  defaultSettings: ProjectFieldSettings | null;
}

/**
 * Entry of the project definition as it is sent to the backend: settings live
 * on the project data field level so they are defined once and reused by every
 * form that references the field.
 */
export interface ProjectDefinitionEntry {
  type: string;
  id: string;
  label: string;
  settings?: ProjectFieldSettings;
}

export interface ProjectField {
  id: string;
  type: ProjectFieldType;
  label: string;
  settings: ProjectFieldSettings;
}

/**
 * Role definition as it is sent to the backend: a name plus the number of
 * slots available for this role in the project.
 */
export interface ProjectRoleDefinitionEntry {
  id: string;
  kind: ProjectRoleKind;
  name: string;
  slots: number;
}

export interface ProjectRole {
  id: string;
  kind: ProjectRoleKind;
  name: string;
  /** Slots available for the role in the project. Always >= 1. */
  slots: number;
  /** Supplied by the backend; required roles cannot be removed. */
  required: boolean;
}

export interface ProjectDefinitionOutput {
  name: string;
  fields: ProjectDefinitionEntry[];
  roles: ProjectRoleDefinitionEntry[];
}

export type ProjectDefinitionEditingData = Omit<
  ProjectDefinitionOutput,
  'roles'
> & {
  roles: Array<ProjectRoleDefinitionEntry & { required: boolean }>;
};
