import { useTranslation } from '@/shared/utils/i18n';
import {
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  ArrowsOutIcon,
  CopyIcon,
  MagnifyingGlassIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import { reatomComponent } from '@reatom/react';

import { Button } from '@repo/ui-kit/components/common/data-display/button';
import { Shortcut } from '@repo/ui-kit/components/common/data-display/shortcut';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@repo/ui-kit/components/common/floating/tooltip';
import { InlineInput } from '@repo/ui-kit/components/common/form/inline-input';
import { Separator } from '@repo/ui-kit/components/common/layout/separator';

import {
  canRedoAtom,
  canUndoAtom,
  deleteSelected,
  duplicateSelected,
  fitViewport,
  redo,
  renameSelected,
  selectedElementAtom,
  setCommandPaletteOpen,
  undo,
  zoomIn,
  zoomOut,
} from '../models/editor-model';

interface ActionProps {
  labelKey: string;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
  active?: boolean;
}

export const BpmnSearch = reatomComponent(function BpmnSearch() {
  const { t } = useTranslation();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          intent="neutral"
          size="icon-sm"
          className="ui:size-8"
          aria-label={t('bpmnEditor.command.open')}
          onClick={() => setCommandPaletteOpen(true)}
        >
          <MagnifyingGlassIcon className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <span className="flex items-center gap-2">
          {t('bpmnEditor.command.open')}
          <Shortcut keys="Mod+k" />
        </span>
      </TooltipContent>
    </Tooltip>
  );
});

const Action = ({
  labelKey,
  children,
  onClick,
  disabled,
  destructive = false,
  active = false,
}: ActionProps) => {
  const { t } = useTranslation();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant={active ? 'solid' : 'ghost'}
          intent={active ? 'primary' : destructive ? 'destructive' : 'neutral'}
          size="icon-sm"
          className="size-8"
          aria-label={t(labelKey)}
          disabled={disabled}
          onClick={onClick}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{t(labelKey)}</TooltipContent>
    </Tooltip>
  );
};

/** Swaps between the general viewport actions and the selection actions. */
export const BpmnContextActions = reatomComponent(
  function BpmnContextActions() {
    const { t } = useTranslation();
    const selected = selectedElementAtom();

    if (!selected) {
      return (
        <>
          <Action
            labelKey="bpmnEditor.toolbar.zoomOut"
            onClick={() => zoomOut()}
          >
            <MagnifyingGlassMinusIcon className="size-4" />
          </Action>
          <Action labelKey="bpmnEditor.toolbar.zoomIn" onClick={() => zoomIn()}>
            <MagnifyingGlassPlusIcon className="size-4" />
          </Action>
          <Action
            labelKey="bpmnEditor.toolbar.fit"
            onClick={() => fitViewport()}
          >
            <ArrowsOutIcon className="size-4" />
          </Action>
        </>
      );
    }

    return (
      <>
        <InlineInput
          className="w-min max-w-48 text-sm"
          value={selected.name}
          placeholder={t('bpmnEditor.menu.untitled')}
          onValueChange={renameSelected}
        />

        <Separator orientation="vertical" className="max-h-5" />

        <Action
          labelKey="bpmnEditor.menu.duplicate"
          onClick={() => duplicateSelected()}
        >
          <CopyIcon className="size-4" />
        </Action>
        <Action
          labelKey="bpmnEditor.menu.delete"
          destructive
          onClick={() => deleteSelected()}
        >
          <TrashIcon className="size-4" />
        </Action>
      </>
    );
  },
);

/** Undo and redo controls for the shared design top bar. */
export const BpmnHistoryActions = reatomComponent(
  function BpmnHistoryActions() {
    const canUndo = canUndoAtom();
    const canRedo = canRedoAtom();

    return (
      <>
        <Action
          labelKey="bpmnEditor.topbar.undo"
          disabled={!canUndo}
          onClick={undo}
        >
          <ArrowUUpLeftIcon className="size-4" />
        </Action>
        <Action
          labelKey="bpmnEditor.topbar.redo"
          disabled={!canRedo}
          onClick={redo}
        >
          <ArrowUUpRightIcon className="size-4" />
        </Action>
      </>
    );
  },
);
