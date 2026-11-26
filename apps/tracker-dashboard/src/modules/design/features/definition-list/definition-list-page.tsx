import { useEffect, useState } from 'react';

import { useTranslation } from '@/shared/utils/i18n';
import { wrap } from '@reatom/core';
import { reatomComponent } from '@reatom/react';

import { Button } from '@repo/ui-kit/components/common/data-display/button';

import {
  refreshDefinitionList,
  startDefinitionList,
  stopDefinitionList,
} from '../../models/definition-list/definition-list';
import { projectDefinitionList } from '../../models/definition-list/list-state';
import { CreateDefinitionDialog } from './create-definition-dialog';
import { DefinitionsPagination } from './definitions-table/definitions-pagination';
import { DefinitionsTable } from './definitions-table/definitions-table';

export const DefinitionListPage = reatomComponent(
  function DefinitionListPage() {
    const { t } = useTranslation();
    const [createOpen, setCreateOpen] = useState(false);

    useEffect(() => {
      void wrap(startDefinitionList());

      return () => {
        stopDefinitionList();
      };
    }, []);

    const handleCreate = () => {
      setCreateOpen(true);
    };

    const handleRefresh = () => {
      void wrap(refreshDefinitionList());
    };

    return (
      <section className="flex flex-col gap-5">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">
              {t('definitionList.title')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t('definitionList.description')}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={projectDefinitionList.status().isPending}
              onClick={handleRefresh}
            >
              {t('definitionList.refresh')}
            </Button>
            <Button onClick={handleCreate}>{t('definitionList.create')}</Button>
          </div>
        </header>
        <DefinitionsTable />
        <DefinitionsPagination />
        <CreateDefinitionDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
        />
      </section>
    );
  },
);
