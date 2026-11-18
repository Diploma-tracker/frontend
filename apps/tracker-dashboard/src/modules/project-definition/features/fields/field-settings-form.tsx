import { useRef } from 'react';

import {
  type ImmediateJsonFormsChangeConfig,
  createCustomAjv,
  jsonFormsRenderers,
} from '@/shared/components/json-forms';
import type { JsonSchema } from '@jsonforms/core';
import { JsonForms } from '@jsonforms/react';
import { isDeepEqual, isRec } from '@reatom/core';

import { projectDefinitionLoadVersionAtom } from '../../models/editor-state';
import { updateProjectFieldAction } from '../../models/field-actions';
import type { ProjectField, ProjectFieldSettings } from '../../models/types';

const settingsAjv = createCustomAjv();

interface FieldSettingsFormProps {
  field: ProjectField;
  schema: JsonSchema;
  loadVersion: number;
}

/** JSON Forms timing stays in this adapter, not the visual panel or editor state. */
export function FieldSettingsForm({
  field,
  schema,
  loadVersion,
}: FieldSettingsFormProps) {
  const pending = useRef<ProjectFieldSettings | null>(null);
  const update = (data: unknown) => {
    if (loadVersion !== projectDefinitionLoadVersionAtom() || !isRec(data))
      return;
    updateProjectFieldAction(field.id, { settings: data });
    return data;
  };

  const handleImmediateChange = (data: unknown) => {
    const settings = update(data);
    if (settings) pending.current = settings;
  };

  const handleChange = (state: { data?: unknown }) => {
    if (pending.current) {
      // Reject older debounced echoes without depending on object key order.
      if (!isDeepEqual(state.data, pending.current)) return;
      pending.current = null;
    }
    update(state.data);
  };

  const config: ImmediateJsonFormsChangeConfig = {
    onImmediateChange: handleImmediateChange,
  };

  return (
    <JsonForms
      ajv={settingsAjv}
      data={field.settings}
      schema={schema}
      renderers={jsonFormsRenderers}
      validationMode="ValidateAndShow"
      config={config}
      onChange={handleChange}
    />
  );
}
