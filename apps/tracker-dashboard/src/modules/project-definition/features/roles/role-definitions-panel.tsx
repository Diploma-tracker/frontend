import { useTranslation } from '@/shared/utils/i18n';
import { PlusIcon } from '@phosphor-icons/react';
import { reatomComponent } from '@reatom/react';

import { Button } from '@repo/ui-kit/components/common/data-display/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui-kit/components/common/layout/card';

import {
  addProjectRoleAction,
  duplicateRoleIdsAtom,
  projectRolesAtom,
} from '../../models';
import { ProjectRoleRow } from './project-role-row';

export const RoleDefinitionsPanel = reatomComponent(
  function RoleDefinitionsPanel() {
    const { t } = useTranslation();
    const roles = projectRolesAtom();
    const duplicateIds = duplicateRoleIdsAtom();
    const handleAddRole = () => {
      addProjectRoleAction();
    };

    return (
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>{t('projectDefinition.roles.title')}</CardTitle>
          <CardDescription>
            {t('projectDefinition.roles.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {roles.map((role) => (
            <ProjectRoleRow
              key={role.id}
              role={role}
              isDuplicate={duplicateIds.has(role.id)}
            />
          ))}
          <div>
            <Button type="button" variant="outline" onClick={handleAddRole}>
              <PlusIcon data-icon="inline-start" />
              {t('projectDefinition.roles.add')}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  },
  'RoleDefinitionsPanel',
);
