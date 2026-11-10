import { DeclarativeForm } from '@/shared/components/json-forms';
import { useTranslation } from '@/shared/utils/i18n';
import { FilesIcon } from '@phosphor-icons/react';
import { reatomComponent, useAtom } from '@reatom/react';

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@repo/ui-kit/components/common/states/empty';
import { cn } from '@repo/ui-kit/lib/utils';

import { builderOutput, previewDataAtom } from '../../models/builder-state';
import { UnavailableFormPreview } from './unavailable-form-preview';

interface FormBuilderPreviewProps {
  classNames?: string;
}

/**
 * Live preview of the form being built. Pulls the JSON Schema + uiSchema pair
 * from the builder state and hands them, with the draft data, to the shared
 * {@link DeclarativeForm}; all rendering and validation lives there.
 */
export const FormBuilderPreview = reatomComponent(function FormBuilderPreview({
  classNames,
}: FormBuilderPreviewProps) {
  const { t } = useTranslation();
  const [data, setData] = useAtom(previewDataAtom);
  const preview = builderOutput();
  if (preview.status === 'unavailable') return <UnavailableFormPreview />;
  const { schema, uischema } = preview;

  return (
    <DeclarativeForm
      className={cn('w-2xl', classNames)}
      schema={schema}
      uischema={uischema}
      data={data}
      onChange={setData}
      onSubmit={() => {}}
      submitLabel={t('formBuilder.preview.submit')}
      crossFieldErrorLabel={t('formBuilder.preview.crossFieldError')}
      emptyState={
        <Empty>
          <EmptyContent>
            <EmptyMedia variant="icon">
              <FilesIcon />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>{t('formBuilder.preview.emptyTitle')}</EmptyTitle>
              <EmptyDescription>
                {t('formBuilder.preview.emptyDescription')}
              </EmptyDescription>
            </EmptyHeader>
          </EmptyContent>
        </Empty>
      }
    />
  );
});
