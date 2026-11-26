import { TablePagination } from '@/shared/components';
import { useTranslation } from '@/shared/utils/i18n';
import { reatomComponent } from '@reatom/react';

import { changeDefinitionPage } from '../../../models/definition-list/definition-list';
import { projectDefinitionList } from '../../../models/definition-list/list-state';

export const DefinitionsPagination = reatomComponent(
  function DefinitionsPagination() {
    const { t } = useTranslation();
    const filter = projectDefinitionList.filter();
    const data = projectDefinitionList.data();

    const handlePageSizeChange = (pageSize: number) => {
      changeDefinitionPage(1, pageSize);
    };

    return (
      <footer className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          {t('definitionList.total', { count: data?.total ?? 0 })}
        </p>
        <TablePagination
          page={filter.page}
          totalPages={Math.ceil((data?.total ?? 0) / filter.pageSize)}
          onPageChange={changeDefinitionPage}
          pageSize={filter.pageSize}
          onPageSizeChange={handlePageSizeChange}
        />
      </footer>
    );
  },
);
