import { PageLayout } from '@/layouts/page-layout/page-layout';
import { DefinitionListPage, DesignWorkspace } from '@/modules/design';

export const DesignPageComponent = ({
  definitionId,
}: {
  definitionId: string;
}) => (
  <PageLayout height="screen" bleed>
    <DesignWorkspace definitionId={definitionId} />
  </PageLayout>
);
export const DesignEntryPage = () => (
  <PageLayout>
    <DefinitionListPage />
  </PageLayout>
);
