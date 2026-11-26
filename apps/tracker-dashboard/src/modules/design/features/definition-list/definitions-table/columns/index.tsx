import { T } from '@/shared/utils/i18n';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';

import type { ProjectDefinitionSummary } from '@repo/api/project-definition/model';

import { ActionColumn } from './action-column';
import { DefinitionStatus, UpdatedAt } from './definition-cells';

export const definitionColumns: ColumnDef<ProjectDefinitionSummary>[] = [
  {
    id: 'name',
    header: () => <T k="definitionList.name" />,
    cell: ({ row }) => (
      <Link
        className="font-medium underline-offset-4 hover:underline"
        to="/design/$definitionId"
        params={{ definitionId: row.original.definition_id }}
      >
        {row.original.name || <T k="definitionList.untitled" />}
      </Link>
    ),
  },
  {
    id: 'version',
    header: () => <T k="definitionList.version" />,
    cell: ({ row }) =>
      row.original.current_version ?? <T k="definitionList.unpublished" />,
  },
  {
    id: 'status',
    header: () => <T k="definitionList.status" />,
    cell: ({ row }) => <DefinitionStatus definition={row.original} />,
  },
  {
    id: 'updated',
    header: () => <T k="definitionList.updated" />,
    cell: ({ row }) => <UpdatedAt value={row.original.updated_at} />,
  },
  ActionColumn,
];
