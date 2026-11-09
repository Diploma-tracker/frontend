import { DesignEntryPage } from '@/pages/design';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/(app)/_app/design/')({
  component: DesignEntryPage,
});
