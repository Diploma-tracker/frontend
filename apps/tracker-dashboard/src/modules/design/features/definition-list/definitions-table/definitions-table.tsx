import {
  DataTable,
  type TableDataConfig,
} from '@/shared/components/data-table/data-table';
import { useTranslation } from '@/shared/utils/i18n';
import { reatomComponent } from '@reatom/react';

import type { ProjectDefinitionSummary } from '@repo/api/project-definition/model';

import {
  definitionListAtom,
  projectDefinitionList,
} from '../../../models/definition-list/list-state';
import { definitionColumns } from './columns';

export const DefinitionsTable = reatomComponent(function DefinitionsTable() {
  const { t } = useTranslation();
  const data = definitionListAtom();
  const tableDataConfig: TableDataConfig<ProjectDefinitionSummary> = {
    data: data?.items ?? [],
    dataStatus: projectDefinitionList.status(),
    getRowId: (row) => row.definition_id,
    numberOfLoadingLines: projectDefinitionList.filter().pageSize,
  };
  return (
    <DataTable
      columns={definitionColumns}
      tableDataConfig={tableDataConfig}
      emptyContent={
        <p className="p-8 text-center">{t('definitionList.empty')}</p>
      }
      errorContent={
        <p role="alert" className="p-8 text-center text-destructive">
          {t('definitionList.loadError')}
        </p>
      }
    />
  );
});
