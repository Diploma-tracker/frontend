import type { ChangeEvent } from 'react';

import {
  type FormDefinition,
  UnavailableFormPreview,
  formBuilder,
} from '@/modules/forms';
import { FormPreview } from '@/shared/components/json-forms';
import { useTranslation } from '@/shared/utils/i18n';
import { TrashIcon } from '@phosphor-icons/react';
import { reatomComponent } from '@reatom/react';

import { Button } from '@repo/ui-kit/components/common/data-display/button';
import { Input } from '@repo/ui-kit/components/common/form/input';

import { setActiveTab } from '../../../models/definition-editor/editor-navigation';
import {
  createDesignForm,
  filteredFormsAtom,
  formSearchAtom,
  openDesignForm,
  removeDesignForm,
} from '../../../models/definition-editor/editors';

const FormCard = reatomComponent(function FormCard({
  form,
}: {
  form: FormDefinition;
}) {
  const { t } = useTranslation();
  const title = form.name || t('design.untitledForm');
  const preview = formBuilder.preview(form);
  const handleOpen = () => {
    openDesignForm(form.id);
    setActiveTab('forms', 'builder', 'build');
  };
  const handleRemove = () => {
    if (window.confirm(t('designIntegration.deleteFormConfirm')))
      removeDesignForm(form.id);
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={title}
        className="relative w-full min-w-0 rounded-xl text-left transition-shadow outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        onClick={handleOpen}
      >
        {preview.status === 'ready' ? (
          <FormPreview
            inert
            schema={preview.schema}
            uischema={preview.uischema}
            title={title}
            className="w-full rounded-xl"
          />
        ) : (
          <UnavailableFormPreview title={title} />
        )}
      </button>
      <Button
        className="absolute right-2 bottom-2"
        size="icon-sm"
        variant="ghost"
        intent="destructive"
        aria-label={t('designIntegration.deleteForm')}
        onClick={handleRemove}
      >
        <TrashIcon />
      </Button>
    </div>
  );
});

export const DesignFormList = reatomComponent(function DesignFormList() {
  const { t } = useTranslation();
  const forms = filteredFormsAtom();
  const handleCreate = () => {
    createDesignForm();
    setActiveTab('forms', 'builder', 'build');
  };
  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    formSearchAtom.set(event.target.value);
  };

  return (
    <section className="mx-auto flex h-full max-w-5xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{t('design.forms')}</h1>
        <Button onClick={handleCreate}>{t('design.createForm')}</Button>
      </div>
      <Input
        aria-label={t('common.search')}
        placeholder={t('common.search')}
        value={formSearchAtom()}
        onChange={handleSearch}
        className="max-w-md"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {forms.map((form) => (
          <FormCard key={form.id} form={form} />
        ))}

        {forms.length === 0 && (
          <p className="col-span-full py-8 text-center text-muted-foreground">
            {t('common.noResults')}
          </p>
        )}
      </div>
    </section>
  );
});
