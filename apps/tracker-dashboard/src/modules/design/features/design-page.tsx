import { useEffect } from 'react';

import { isActiveAtom } from '@/modules/bpmn-editor';
import { ProjectDefinitionEditor } from '@/modules/project-definition';
import { CREATE_DESIGN_FORM_EVENT } from '@/shared/events/design';
import { reatomComponent } from '@reatom/react';

import { cn } from '@repo/ui-kit/lib/utils';

import { activeTabPathAtom, setActiveTab } from '../models/design-model';
import { createFormDraft } from '../models/form-drafts';
import { DesignBpmnEditor } from './design-bpmn-editor';
import { DesignForms } from './design-forms';
import { INNER_PADDING, TOP_BAR_HEIGHT } from './design-layout';
import { DesignToolbar } from './design-toolbar';

export const DesignPage = reatomComponent(function DesignPage() {
  const path = activeTabPathAtom();
  const activeTopTab = path[0];

  useEffect(() => {
    isActiveAtom.set(activeTopTab === 'bpmn');
    return () => {
      isActiveAtom.set(false);
    };
  }, [activeTopTab]);

  useEffect(() => {
    const handleCreateFormRequest = () => {
      createFormDraft();
      setActiveTab('forms', 'builder', 'build');
    };

    window.addEventListener(CREATE_DESIGN_FORM_EVENT, handleCreateFormRequest);
    return () => {
      window.removeEventListener(
        CREATE_DESIGN_FORM_EVENT,
        handleCreateFormRequest,
      );
    };
  }, []);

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
          {activeTopTab === 'project-definition' && (
            <div style={{ padding: INNER_PADDING }}>
              <ProjectDefinitionEditor />
            </div>
          )}
          {activeTopTab === 'forms' && (
            <div className="h-full min-h-0" style={{ padding: INNER_PADDING }}>
              <DesignForms path={path.slice(1)} />
            </div>
          )}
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
