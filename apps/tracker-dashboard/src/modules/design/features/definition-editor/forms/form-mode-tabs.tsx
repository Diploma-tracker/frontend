import { useTranslation } from '@/shared/utils/i18n';

import { Button } from '@repo/ui-kit/components/common/data-display/button';

import { setActiveTab } from '../../../models/definition-editor/editor-navigation';

interface FormModeTabsProps {
  mode: string;
}

export function FormModeTabs({ mode }: FormModeTabsProps) {
  const { t } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t('sidebar.nav.formBuilder')}
      className="flex items-center gap-1 rounded-lg border bg-muted p-1"
    >
      {(['build', 'preview'] as const).map((tab) => (
        <Button
          key={tab}
          type="button"
          size="sm"
          variant={mode === tab ? 'default' : 'ghost'}
          aria-pressed={mode === tab}
          onClick={() => setActiveTab('forms', 'builder', tab)}
        >
          {t(`formBuilder.tabs.${tab}`)}
        </Button>
      ))}
    </div>
  );
}
