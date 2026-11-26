import { FormBuilder, FormBuilderPreview } from '@/modules/forms';
import { useTranslation } from '@/shared/utils/i18n';

import { Button } from '@repo/ui-kit/components/common/data-display/button';

import { setActiveTab } from '../../../models/definition-editor/editor-navigation';
import { closeDesignForm } from '../../../models/definition-editor/editors';
import { FormModeTabs } from './form-mode-tabs';

interface DesignFormEditorProps {
  mode: string;
}

export function DesignFormEditor({ mode }: DesignFormEditorProps) {
  const { t } = useTranslation();
  const handleBack = () => {
    closeDesignForm();
    setActiveTab('forms', 'search');
  };
  const backButton = (
    <Button variant="ghost" onClick={handleBack}>
      {t('common.back')}
    </Button>
  );
  const modeTabs = <FormModeTabs mode={mode} />;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-auto">
        {mode === 'preview' ? (
          <>
            <div className="mb-6 flex items-center justify-end gap-3">
              {backButton}
              {modeTabs}
            </div>
            <FormBuilderPreview classNames="mx-auto w-full lg:w-1/2 md:w-3/4" />
          </>
        ) : (
          <FormBuilder
            actions={
              <>
                {backButton}
                {modeTabs}
              </>
            }
          />
        )}
      </div>
    </div>
  );
}
