import { ProjectDefinitionEditor } from '@/modules/project-definition';

import { INNER_PADDING } from '../workspace/design-layout';

export function DesignDefinition() {
  return (
    <div style={{ padding: INNER_PADDING }}>
      <ProjectDefinitionEditor />
    </div>
  );
}
