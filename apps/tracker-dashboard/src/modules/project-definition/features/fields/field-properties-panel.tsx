import { useRef } from 'react';

import {
  type ImmediateJsonFormsChangeConfig,
  createCustomAjv,
  jsonFormsRenderers,
} from '@/shared/components/json-forms';
import { useTranslation } from '@/shared/utils/i18n';
import { JsonForms } from '@jsonforms/react';
import { reatomComponent } from '@reatom/react';

import {
  Field,
  FieldDescription,
  FieldLabel,
} from '@repo/ui-kit/components/common/form/field';
import { Input } from '@repo/ui-kit/components/common/form/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui-kit/components/common/layout/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@repo/ui-kit/components/common/states/empty';

import {
  type ProjectFieldSettings,
  fieldTypeLabelKeys,
  projectDefinitionLoadVersionAtom,
  projectFieldSettingsSchema,
  selectedFieldAtom,
  updateProjectFieldAction,
} from '../../models';

const settingsAjv = createCustomAjv();

export const FieldPropertiesPanel = reatomComponent(
  function FieldPropertiesPanel() {
    const { t } = useTranslation();

    const field = selectedFieldAtom();
    const loadVersion = projectDefinitionLoadVersionAtom();
    const pendingImmediateSettings = useRef<{
      fieldId: string;
      loadVersion: number;
      data: ProjectFieldSettings;
    } | null>(null);

    if (!field) {
      return (
        <Card className="min-h-[25rem]">
          <CardHeader>
            <CardTitle>{t('projectDefinition.properties.title')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col">
            <Empty>
              <EmptyHeader>
                <EmptyTitle>
                  {t('projectDefinition.properties.emptyTitle')}
                </EmptyTitle>
                <EmptyDescription>
                  {t('projectDefinition.properties.emptyDescription')}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardContent>
        </Card>
      );
    }

    const settingsSchema = projectFieldSettingsSchema(field.type);

    const updateSettings = (data: unknown) => {
      // Ignore delayed JSON Forms emissions from content replaced by Save/Discard.
      if (loadVersion !== projectDefinitionLoadVersionAtom()) return;
      // Preserve JSON Forms' emitted identity unless nullable normalization changes it.
      let settings = (data as ProjectFieldSettings | undefined) ?? {};
      for (const [key, schema] of Object.entries(
        settingsSchema?.properties ?? {},
      )) {
        if (
          settings[key] === undefined &&
          Array.isArray(schema.type) &&
          schema.type.includes('null')
        ) {
          settings = { ...settings, [key]: null };
        }
      }
      if (settings !== field.settings)
        updateProjectFieldAction(field.id, { settings });
      return settings;
    };

    return (
      <Card className="min-h-[25rem]">
        <CardHeader>
          <CardTitle>{t('projectDefinition.properties.title')}</CardTitle>
          <CardDescription>
            {fieldTypeLabelKeys[field.type]
              ? t(fieldTypeLabelKeys[field.type]!)
              : field.type}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor={`project-field-label-${field.id}`}>
              {t('designIntegration.label')}
            </FieldLabel>
            <Input
              id={`project-field-label-${field.id}`}
              value={field.label}
              onChange={(event) =>
                updateProjectFieldAction(field.id, {
                  label: event.target.value,
                })
              }
            />
          </Field>

          {settingsSchema ? (
            <>
              <JsonForms
                key={`${loadVersion}:${field.id}`}
                ajv={settingsAjv}
                data={field.settings}
                schema={settingsSchema}
                renderers={jsonFormsRenderers}
                config={
                  {
                    onImmediateChange: (data) => {
                      const settings = updateSettings(data);
                      if (settings)
                        pendingImmediateSettings.current = {
                          fieldId: field.id,
                          loadVersion,
                          data: settings,
                        };
                    },
                  } satisfies ImmediateJsonFormsChangeConfig
                }
                validationMode="ValidateAndShow"
                onChange={(state) => {
                  const pending = pendingImmediateSettings.current;
                  if (
                    pending?.fieldId === field.id &&
                    pending.loadVersion === loadVersion
                  ) {
                    // JSON Forms debounces notifications: an older echo must not
                    // overwrite a newer synchronous tag addition/removal.
                    if (
                      JSON.stringify(state.data) !==
                      JSON.stringify(pending.data)
                    )
                      return;
                    pendingImmediateSettings.current = null;
                  }
                  updateSettings(state.data);
                }}
              />
              <FieldDescription>
                {t('projectDefinition.properties.settings.description')}
              </FieldDescription>
            </>
          ) : null}
        </CardContent>
      </Card>
    );
  },
  'FieldPropertiesPanel',
);
