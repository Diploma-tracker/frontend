import { useTranslation } from '@/shared/utils/i18n';
import { reatomComponent } from '@reatom/react';

import {
  Alert,
  AlertDescription,
} from '@repo/ui-kit/components/common/floating/alert';

import { lastErrorAtom } from '../models/editor-model';

/** Surfaces the latest editor error while the diagram is on screen. */
export const BpmnErrorAlert = reatomComponent(function BpmnErrorAlert() {
  const { t } = useTranslation();
  const error = lastErrorAtom();

  if (!error) return null;

  return (
    <Alert
      className="absolute right-4 bottom-4 left-4 z-50"
      variant="destructive"
    >
      <AlertDescription>{t(error)}</AlertDescription>
    </Alert>
  );
});
