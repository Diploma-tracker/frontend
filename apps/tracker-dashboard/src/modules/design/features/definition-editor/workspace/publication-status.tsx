import { k, useTranslation } from '@/shared/utils/i18n';
import { reatomComponent } from '@reatom/react';

import { draftAtom } from '../../../models/definition-editor/document-state';
import { definitionPublicationStatesAtom } from '../../../models/publication/publication-tracking';
import {
  type PublicationStatus,
  isPublicationStatus,
} from '../../../models/publication/publication-types';

export const PublicationStatusFeedback = reatomComponent(
  function PublicationStatusFeedback() {
    const { t } = useTranslation();
    const draft = draftAtom();

    const observation =
      definitionPublicationStatesAtom()[draft?.definition_id ?? ''];
    const publication = observation?.state?.publication;
    const publishedVersion = publication?.published_version;
    const lastErrorCode = publication?.last_error_code;

    const label = getStatusLabel(
      publication?.status,
      Boolean(draft?.metadata.pending_publication_id),
    );

    return (
      <>
        {label && (
          <p role="status" className="border-b px-3 py-1">
            {t(label)}
            {Boolean(publishedVersion) && ` (${publishedVersion})`}
            {lastErrorCode && ` — ${lastErrorCode}`}
          </p>
        )}

        {observation?.error && (
          <p role="alert" className="px-3 text-destructive">
            {t('designIntegration.trackingError')}
          </p>
        )}
      </>
    );
  },
);

function getStatusLabel(
  status: string | undefined,
  hasPendingPublication: boolean,
) {
  if (status && isPublicationStatus(status)) {
    return labels[status];
  }

  if (hasPendingPublication) {
    return labels.PUBLISHING;
  }

  return null;
}

const labels = {
  PUBLISHING: k('designIntegration.publishing'),
  WAITING_RETRY: k('designIntegration.waitingRetry'),
  SUCCEEDED: k('designIntegration.published'),
  FAILED: k('designIntegration.failed'),
  CANCELLED: k('designIntegration.cancelled'),
} as const satisfies Record<PublicationStatus, string>;
