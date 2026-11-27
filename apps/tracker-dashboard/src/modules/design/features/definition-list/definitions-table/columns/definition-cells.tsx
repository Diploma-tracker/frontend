import { useTranslation } from '@/shared/utils/i18n';

import type { ProjectDefinitionSummary } from '@repo/api/model';
import { Badge } from '@repo/ui-kit/components/common/data-display/badge';

const statusPresentation = {
  FAILED: { label: 'definitionList.failed', intent: 'destructive' },
  PUBLISHING: { label: 'definitionList.publishing', intent: 'pending' },
  HAS_EDITS: { label: 'definitionList.hasEdits', intent: 'draft' },
  NO_EDITS: { label: 'definitionList.noEdits', intent: 'success' },
} as const satisfies Record<
  ProjectDefinitionSummary['editingStatus'],
  { label: string; intent: string }
>;

export function DefinitionStatus({
  definition,
}: {
  definition: ProjectDefinitionSummary;
}) {
  const { t } = useTranslation();
  const presentation = statusPresentation[definition.editingStatus];
  const lastErrorCode = definition.publication?.lastErrorCode;
  let label: string = presentation.label;
  if (
    definition.editingStatus === 'PUBLISHING' &&
    definition.publication?.status === 'WAITING_RETRY'
  ) {
    label = 'definitionList.waitingRetry';
  }
  return (
    <div className="flex flex-col gap-2">
      <span role="status">
        <Badge variant="filled" intent={presentation.intent}>
          {t(label)}
        </Badge>
      </span>

      {definition.editingStatus === 'FAILED' && lastErrorCode && (
        <p className="text-sm text-destructive">{lastErrorCode}</p>
      )}
    </div>
  );
}

export function UpdatedAt({ value }: { value: string }) {
  const { i18n } = useTranslation();
  return (
    <time dateTime={value}>
      {new Date(value).toLocaleString(i18n.language)}
    </time>
  );
}
