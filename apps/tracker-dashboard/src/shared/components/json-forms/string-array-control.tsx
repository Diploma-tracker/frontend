import { useTranslation } from '@/shared/utils/i18n';
import { Actions, type ControlProps, coreReducer } from '@jsonforms/core';
import { useJsonForms, withJsonFormsControlProps } from '@jsonforms/react';

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@repo/ui-kit/components/common/form/field';
import { TagsInput } from '@repo/ui-kit/components/common/form/tags-input';

const emptyTags: string[] = [];

/** Optional synchronous delivery for hosts whose Save collects immediately on blur. */
export interface ImmediateJsonFormsChangeConfig {
  onImmediateChange?: (data: unknown) => void;
}

export const UiKitStringArrayControl = withJsonFormsControlProps(
  function StringArrayControl(props: ControlProps) {
    const { t } = useTranslation();
    const { core } = useJsonForms();
    const {
      data,
      label,
      enabled,
      path,
      handleChange,
      errors,
      schema,
      required,
      config,
    } = props;
    const nullable = Array.isArray(schema.type) && schema.type.includes('null');
    return (
      <Field orientation="vertical" data-invalid={errors ? true : undefined}>
        <FieldLabel>{required ? `${label} *` : label}</FieldLabel>
        <TagsInput
          aria-label={label}
          aria-invalid={Boolean(errors)}
          disabled={!enabled}
          value={Array.isArray(data) ? data : emptyTags}
          removeLabel={(value) => t('common.removeTag', { value })}
          onValueChange={(values) => {
            const next = values.length === 0 && nullable ? null : values;
            const onImmediateChange = (
              config as ImmediateJsonFormsChangeConfig | undefined
            )?.onImmediateChange;
            // Use JSON Forms' own path update semantics, including nested settings.
            if (onImmediateChange && core) {
              onImmediateChange(
                coreReducer(
                  core,
                  Actions.update(path, () => next),
                ).data,
              );
            }
            handleChange(path, next);
          }}
        />
        <FieldDescription>{t('common.tagsInputHint')}</FieldDescription>
        {errors && <FieldError>{errors}</FieldError>}
      </Field>
    );
  },
);
