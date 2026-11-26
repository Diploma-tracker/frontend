import { useTranslation } from '@/shared/utils/i18n';

import type { ProjectDefinitionSummary } from '@repo/api/project-definition/model';
import { Badge } from '@repo/ui-kit/components/common/data-display/badge';

const statusPresentation = {
  FAILED: { label: 'definitionList.failed', intent: 'destructive' },
  PUBLISHING: { label: 'definitionList.publishing', intent: 'pending' },
  HAS_EDITS: { label: 'definitionList.hasEdits', intent: 'draft' },
  NO_EDITS: { label: 'definitionList.noEdits', intent: 'success' },
} as const satisfies Record<
  ProjectDefinitionSummary['editing_status'],
  { label: string; intent: string }
>;

export function DefinitionStatus({
  definition,
}: {
  definition: ProjectDefinitionSummary;
}) {
  const { t } = useTranslation();
  const presentation = statusPresentation[definition.editing_status];
  const lastErrorCode = definition.publication?.last_error_code;
  let label: string = presentation.label;
  if (
    definition.editing_status === 'PUBLISHING' &&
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

      {definition.editing_status === 'FAILED' && lastErrorCode && (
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
