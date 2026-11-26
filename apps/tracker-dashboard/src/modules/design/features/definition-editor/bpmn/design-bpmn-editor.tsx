import {
  BpmnCanvas,
  BpmnCommandPalette,
  BpmnErrorAlert,
  BpmnKeyboard,
  BpmnProperties,
  BpmnPropertiesPill,
  BpmnToolBar,
  isActiveAtom,
  isPropertiesOpenAtom,
} from '@/modules/bpmn-editor';
import { reatomComponent } from '@reatom/react';

import { cn } from '@repo/ui-kit/lib/utils';

import { designReadOnlyAtom } from '../../../models/definition-editor/editor-session';
import { INNER_PADDING } from '../workspace/design-layout';

/**
 * The BPMN canvas area of the design page. Kept mounted across tabs so the
 * diagram session survives switching between design views.
 */
export const DesignBpmnEditor = reatomComponent(function DesignBpmnEditor() {
  const isActive = isActiveAtom();
  const isPropertiesOpen = isPropertiesOpenAtom();

  return (
    <div
      inert={!isActive || designReadOnlyAtom()}
      aria-hidden={!isActive}
      className="relative h-full w-full overflow-hidden"
    >
      <BpmnKeyboard />

      <div className="absolute inset-0">
        <BpmnCanvas />
      </div>

      <div
        className="pointer-events-none absolute"
        style={{
          margin: INNER_PADDING,
          height: `calc(100% - ${INNER_PADDING} * 2)`,
          width: `calc(100% - ${INNER_PADDING} * 2)`,
        }}
      >
        <div className="pointer-events-auto absolute top-1/2 hidden max-h-8/12 w-16 -translate-y-1/2 md:block">
          <BpmnToolBar />
        </div>

        <div
          aria-hidden={!isPropertiesOpen}
          className={cn(
            'absolute top-32 right-0 bottom-14 flex w-80 flex-col transition-[translate,opacity,visibility] transition-discrete duration-200 ease-out',
            isPropertiesOpen
              ? 'pointer-events-auto translate-x-0 opacity-100'
              : 'pointer-events-none invisible translate-x-full opacity-0',
          )}
        >
          <BpmnProperties />
        </div>

        <BpmnPropertiesPill
          className={cn(
            'pointer-events-auto absolute top-1/2 right-0 z-40 size-9 -translate-y-1/2 transition-[translate,opacity] duration-200 ease-out',
            isPropertiesOpen
              ? 'pointer-events-none translate-x-2 opacity-0'
              : 'translate-x-0 opacity-100',
          )}
        />
      </div>

      <BpmnErrorAlert />

      {isActive && <BpmnCommandPalette />}
    </div>
  );
});
