import { reatomComponent } from '@reatom/react';

import { designReadOnlyAtom } from '../../../models/definition-editor/editor-session';
import { selectedFormIdAtom } from '../../../models/definition-editor/editors';
import { INNER_PADDING } from '../workspace/design-layout';
import { DesignFormEditor } from './form-editor';
import { DesignFormList } from './form-list';

interface DesignFormsProps {
  path: string[];
}

export const DesignForms = reatomComponent(function DesignForms({
  path,
}: DesignFormsProps) {
  const selectedId = selectedFormIdAtom();
  const section = path[0] ?? 'search';
  const mode = path[1] ?? 'build';
  const readOnly = designReadOnlyAtom();

  return (
    <fieldset
      disabled={readOnly}
      inert={readOnly}
      className="h-full min-h-0"
      style={{ padding: INNER_PADDING }}
    >
      {selectedId && section === 'builder' ? (
        <DesignFormEditor mode={mode} />
      ) : (
        <DesignFormList />
      )}
    </fieldset>
  );
});
