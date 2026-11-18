import type { ChangeEvent } from 'react';

import { useTranslation } from '@/shared/utils/i18n';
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
  getProjectFieldType,
  projectDefinitionLoadVersionAtom,
  selectedFieldAtom,
  updateProjectFieldAction,
} from '../../models';
import { FieldSettingsForm } from './field-settings-form';
import { fieldTypeLabelKeys } from './field-type-presentation';

export const FieldPropertiesPanel = reatomComponent(
  function FieldPropertiesPanel() {
    const { t } = useTranslation();
    const field = selectedFieldAtom();
    const loadVersion = projectDefinitionLoadVersionAtom();
    if (!field)
      return (
        <Card className="min-w-0 xl:min-h-[25rem]">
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
    const schema = getProjectFieldType(field.type)?.settingsSchema;
    const labelKey = fieldTypeLabelKeys[field.type];
    const handleLabelChange = (event: ChangeEvent<HTMLInputElement>) => {
      updateProjectFieldAction(field.id, { label: event.target.value });
    };
    return (
      <Card className="min-w-0 xl:min-h-[25rem]">
        <CardHeader>
          <CardTitle>{t('projectDefinition.properties.title')}</CardTitle>
          <CardDescription>
            {labelKey ? t(labelKey) : field.type}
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
              onChange={handleLabelChange}
            />
          </Field>
          {schema && (
            <>
              <FieldSettingsForm
                key={`${loadVersion}:${field.id}`}
                field={field}
                schema={schema}
                loadVersion={loadVersion}
              />
              <FieldDescription>
                {t('projectDefinition.properties.settings.description')}
              </FieldDescription>
            </>
          )}
        </CardContent>
      </Card>
    );
  },
  'FieldPropertiesPanel',
);
