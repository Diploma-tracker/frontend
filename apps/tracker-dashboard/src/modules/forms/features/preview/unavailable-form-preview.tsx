import { useTranslation } from '@/shared/utils/i18n';

export function UnavailableFormPreview({ title }: { title?: string }) {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl border bg-muted/30 p-4 text-sm text-muted-foreground">
      {title && <p className="font-medium text-foreground">{title}</p>}
      <p>{t('formBuilder.preview.unavailable')}</p>
    </div>
  );
}
