import {
  BpmnContextActions,
  BpmnHistoryActions,
  BpmnSearch,
} from '@/modules/bpmn-editor';
import { reatomComponent } from '@reatom/react';

import { Separator } from '@repo/ui-kit/components/common/layout/separator';

import { activeTabPathAtom } from '../../../models/definition-editor/editor-navigation';
import { designReadOnlyAtom } from '../../../models/definition-editor/editor-session';
import { DesignActions } from './design-actions';
import { DesignTabs } from './design-tabs';

/**
 * Single top bar for the whole design page: BPMN history and context actions on
 * the left, design navigation in the middle, search and design actions on the
 * right. The BPMN controls only appear while the process tab is active.
 */
export const DesignToolbar = reatomComponent(function DesignToolbar() {
  const isBpmn = activeTabPathAtom()[0] === 'bpmn';

  return (
    <div className="grid h-12 w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 rounded-xl border bg-background/95 px-2 py-1 shadow-sm backdrop-blur">
      <div className="flex min-w-0 items-center gap-1">
        {isBpmn && (
          <div
            inert={designReadOnlyAtom()}
            className="hidden items-center gap-1 md:flex"
          >
            <BpmnHistoryActions />
            <Separator
              orientation="vertical"
              className="mx-1 max-h-5 shrink-0"
            />
            <BpmnContextActions />
          </div>
        )}
      </div>

      <div className="flex min-w-0 items-center justify-center gap-1">
        {isBpmn && (
          <Separator
            orientation="vertical"
            className="mx-1 hidden max-h-5 shrink-0 md:block"
          />
        )}
        <DesignTabs embedded />
        {isBpmn && (
          <Separator
            orientation="vertical"
            className="mx-1 hidden max-h-5 shrink-0 md:block"
          />
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1 justify-self-end">
        {isBpmn && <BpmnSearch />}
        <DesignActions />
      </div>
    </div>
  );
});
