import { useEffect } from 'react';

import { k, useTranslation } from '@/shared/utils/i18n';
import { wrap } from '@reatom/core';
import { reatomComponent } from '@reatom/react';
import { useBlocker } from '@tanstack/react-router';

import { Button } from '@repo/ui-kit/components/common/data-display/button';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@repo/ui-kit/components/common/floating/alert-dialog';

import {
  designBusyAtom,
  designErrorAtom,
  designLoadingAtom,
  designReadOnlyAtom,
  discardDesign,
  draftAtom,
  loadDesign,
  previewErrorAtom,
  remoteDefinitionChangedAtom,
  saveDesign,
  stopDesignSession,
} from '../../../models/definition-editor/editor-session';
import { hasChanges } from '../../../models/definition-editor/editors';
import { DesignPage } from './design-page';
import { PublicationStatusFeedback } from './publication-status';

export const DesignWorkspace = reatomComponent(function DesignWorkspace({
  definitionId,
}: {
  definitionId: string;
}) {
  const { t } = useTranslation();
  const draft = draftAtom();
  const error = designErrorAtom();

  useEffect(() => {
    void wrap(loadDesign(definitionId));
    return () => {
      stopDesignSession();
    };
  }, [definitionId]);

  const blocker = useBlocker({
    shouldBlockFn: () => hasChanges() || designBusyAtom(),
    withResolver: true,
    enableBeforeUnload: () => hasChanges() || designBusyAtom(),
  });

  const issues = Array.isArray(error?.extra.issues) ? error.extra.issues : [];

  const handleReload = () => {
    if (hasChanges() && !window.confirm(t('designIntegration.reloadConfirm'))) {
      return;
    }
    void wrap(loadDesign(definitionId));
  };

  const handleSaveAndLeave = wrap(async () => {
    const saved = await wrap(saveDesign());
    if (saved && blocker.status === 'blocked') {
      blocker.proceed();
    }
  });

  const handleDiscardAndLeave = () => {
    discardDesign();
    if (blocker.status === 'blocked') {
      blocker.proceed();
    }
  };

  const handleLeaveDialogChange = (open: boolean) => {
    if (!open && blocker.status === 'blocked') {
      blocker.reset();
    }
  };

  if (designLoadingAtom()) {
    return <p role="status">{t('designIntegration.loading')}</p>;
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {error && (
        <div role="alert" className="border-b p-3 text-destructive">
          <p>{t(getErrorMessageKey(error.status))}</p>

          <ul>
            {issues.map((issue, index) => (
              <ValidationIssue
                key={index}
                issue={issue}
                missingReference={error.extra.code === 'INVALID_REFERENCES'}
              />
            ))}
          </ul>

          <Button
            variant="outline"
            disabled={designBusyAtom()}
            onClick={handleReload}
          >
            {t('designIntegration.reload')}
          </Button>
        </div>
      )}

      <PublicationStatusFeedback />

      {remoteDefinitionChangedAtom() && (
        <div role="status" className="border-b p-3">
          <p>{t('designIntegration.remoteChanged')}</p>

          <Button
            variant="outline"
            disabled={designBusyAtom()}
            onClick={handleReload}
          >
            {t('designIntegration.reload')}
          </Button>
        </div>
      )}

      {previewErrorAtom() && (
        <p role="alert" className="px-3 text-destructive">
          {t('designIntegration.previewError')}
        </p>
      )}

      {draft && (
        <div className="min-h-0 flex-1">
          <DesignPage />
        </div>
      )}

      <AlertDialog
        open={blocker.status === 'blocked'}
        onOpenChange={handleLeaveDialogChange}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('designIntegration.leaveTitle')}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {t('designIntegration.leaveDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <Button
              disabled={designReadOnlyAtom()}
              onClick={handleSaveAndLeave}
            >
              {t('design.formLeave.saveAndLeave')}
            </Button>

            <Button
              variant="outline"
              disabled={designBusyAtom()}
              onClick={handleDiscardAndLeave}
            >
              {t('design.formLeave.discardAndLeave')}
            </Button>

            <AlertDialogCancel>{t('common.confirm.cancel')}</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
});

function getErrorMessageKey(status: number) {
  return errorMessageKeys[status] ?? k('designIntegration.error');
}

const errorMessageKeys: Partial<Record<number, string>> = {
  409: k('designIntegration.conflict'),
  403: k('designIntegration.forbidden'),
  404: k('designIntegration.notFound'),
};

function getIssueDetails(issue: unknown) {
  if (!issue || typeof issue !== 'object') return null;

  const item = issue as Record<string, unknown>;

  return {
    path: Array.isArray(item.path) ? item.path.join(' / ') : '',
    message: typeof item.message === 'string' ? item.message : '',
  };
}

function ValidationIssue({
  issue,
  missingReference,
}: {
  issue: unknown;
  missingReference: boolean;
}) {
  const { t } = useTranslation();
  const details = getIssueDetails(issue);
  if (!details) return null;

  let message = details.message;
  if (missingReference) {
    message = t('designIntegration.missingReference');
  }

  return (
    <li>
      {details.path}: {message}
    </li>
  );
}
