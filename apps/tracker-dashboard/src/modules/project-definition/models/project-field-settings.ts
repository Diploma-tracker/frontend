import type { JsonSchema } from '@jsonforms/core';
import { atom } from '@reatom/core';

/** Supplied by the host; JSON Schema dictionaries are never case-converted. */
export const fieldSettingsSchemasAtom = atom<Record<string, JsonSchema | null>>(
  {},
  'projectDefinition.settingsSchemas',
);
export const projectFieldSettingsSchema = (type: string): JsonSchema | null =>
  fieldSettingsSchemasAtom()[type] ?? null;
