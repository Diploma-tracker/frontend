import { DesignPageComponent } from '@/pages/design';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/(app)/_app/design/$definitionId')({
  component: Editor,
});
function Editor() {
  const { definitionId } = Route.useParams();
  return <DesignPageComponent definitionId={definitionId} />;
}
