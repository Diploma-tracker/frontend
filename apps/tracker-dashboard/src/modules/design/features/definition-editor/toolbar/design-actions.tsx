import { useState } from 'react';

import { ConfirmationModal } from '@/shared/components/confirmation-modal/confirmation-modal';
import { useTranslation } from '@/shared/utils/i18n';
import { wrap } from '@reatom/core';
import { reatomComponent } from '@reatom/react';

import { Button } from '@repo/ui-kit/components/common/data-display/button';

import {
  designReadOnlyAtom,
  discardDesign,
  saveDesign,
} from '../../../models/definition-editor/editor-session';
import { hasChanges } from '../../../models/definition-editor/editors';

export const DesignActions = reatomComponent(function DesignActions() {
  const { t } = useTranslation();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const readOnly = designReadOnlyAtom();

  return (
    <>
      <div className="flex items-center gap-1">
        <Button
          size="sm"
          disabled={readOnly || !hasChanges()}
          onClick={() => {
            void wrap(saveDesign());
          }}
        >
          {t('design.actions.save')}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={readOnly || !hasChanges()}
          onClick={() => setConfirmDiscard(true)}
        >
          {t('design.actions.discard')}
        </Button>
      </div>
      <ConfirmationModal
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title={t('common.confirm.discardTitle')}
        description={t('designIntegration.discardDescription')}
        confirmLabel={t('design.actions.discard')}
        confirmIntent="destructive"
        onConfirm={() => {
          discardDesign();
          setConfirmDiscard(false);
        }}
      />
    </>
  );
});
