import { reatomComponent } from '@reatom/react';

import { cn } from '@repo/ui-kit/lib/utils';

import { activeTabPathAtom } from '../../../models/definition-editor/editor-navigation';
import { DesignBpmnEditor } from '../bpmn/design-bpmn-editor';
import { DesignDefinition } from '../definition/design-definition';
import { DesignForms } from '../forms/design-forms';
import { DesignToolbar } from '../toolbar/design-toolbar';
import { INNER_PADDING, TOP_BAR_HEIGHT } from './design-layout';

export const DesignPage = reatomComponent(function DesignPage() {
  const path = activeTabPathAtom();
  const activeTopTab = path[0];

  return (
    <div className="relative isolate flex h-full w-full flex-col overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center"
        style={{ padding: INNER_PADDING }}
      >
        <div className="pointer-events-auto w-full">
          <DesignToolbar />
        </div>
      </div>

      {activeTopTab !== 'bpmn' && (
        <div
          className="shrink-0"
          aria-hidden="true"
          style={{
            height: `calc(${INNER_PADDING} * 2 + ${TOP_BAR_HEIGHT})`,
          }}
        />
      )}

      <div className="relative min-h-0 w-full flex-1">
        <div
          className={cn(
            'h-full w-full overflow-auto',
            activeTopTab === 'bpmn' && 'hidden',
          )}
        >
          {activeTopTab === 'project-definition' && <DesignDefinition />}
          {activeTopTab === 'forms' && <DesignForms path={path.slice(1)} />}
        </div>

        <div
          className={cn(
            'absolute inset-0 z-[1]',
            activeTopTab !== 'bpmn' &&
              'pointer-events-none invisible z-[-1] opacity-0',
          )}
        >
          <DesignBpmnEditor />
        </div>
      </div>
    </div>
  );
});
