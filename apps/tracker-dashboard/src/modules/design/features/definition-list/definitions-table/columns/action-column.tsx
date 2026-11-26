import { actionCell } from '@/shared/components/table/action-cell';
import type { Action } from '@/shared/components/table/action-cell/types';
import { delay } from '@/shared/utils/delay';
import { T } from '@/shared/utils/i18n';
import { wrap } from '@reatom/core';
import { reatomComponent } from '@reatom/react';
import type { ColumnDef } from '@tanstack/react-table';

import type { ProjectDefinitionSummary } from '@repo/api/project-definition/model';

import {
  cancelDefinitionRow,
  publishDefinitionRow,
} from '../../../../models/definition-list/definition-actions';
import {
  PublicationRequestError,
  publicationRequestPending,
} from '../../../../models/publication/publication-actions';

const publicationNotifications: Action<ProjectDefinitionSummary>['notifications'] =
  ({ name }) => ({
    description: name,
    pending: <T k="definitionList.working" />,
    error: (error) => (
      <T
        k={
          error instanceof PublicationRequestError &&
          error.detail.status === 409
            ? 'definitionList.conflict'
            : 'definitionList.actionError'
        }
      />
    ),
  });

const definitionActions: Action<ProjectDefinitionSummary>[] = [
  {
    key: 'open',
    label: <T k="definitionList.open" />,
    link: (item) => ({
      to: '/design/$definitionId',
      params: { definitionId: item.definition_id },
    }),
  },
  {
    key: 'test',
    label: 'Test',
    isActive: () => true,
    action: async () => {
      await delay(2000);
      throw Error('');
    },
    notifications: publicationNotifications,
  },
  {
    key: 'publish',
    label: <T k="definitionList.publish" />,
    isActive: (item) =>
      !publicationRequestPending() && item.draft_state === 'EDITABLE',
    action: (item) => wrap(publishDefinitionRow(item.definition_id)),
    notifications: publicationNotifications,
  },
  {
    key: 'retry',
    label: <T k="definitionList.retryPublish" />,
    isActive: (item) =>
      !publicationRequestPending() && item.editing_status === 'FAILED',
    action: (item) => wrap(publishDefinitionRow(item.definition_id)),
    notifications: publicationNotifications,
  },
  {
    key: 'cancel',
    label: <T k="definitionList.cancelToEdit" />,
    isActive: (item) =>
      !publicationRequestPending() &&
      item.draft_state === 'PUBLICATION_PENDING',
    action: async (item) => {
      if (!item.pending_publication_id) {
        return;
      }

      await wrap(
        cancelDefinitionRow(item.definition_id, item.pending_publication_id),
      );
    },
    modal: {
      title: <T k="definitionList.cancelToEdit" />,
      description: <T k="definitionList.cancelDescription" />,
    },
    notifications: publicationNotifications,
  },
];

export const ActionColumn: ColumnDef<ProjectDefinitionSummary> = {
  id: 'actions',
  header: () => <T k="definitionList.actions" />,
  cell: reatomComponent(actionCell(definitionActions)),
};
