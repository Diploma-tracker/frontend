import { useState } from 'react';

import type { RequiredDefined } from '@/shared/utils/types';
import { type Row } from '@tanstack/react-table';

import { toast } from '@repo/ui-kit/components/common/floating/sonner';

import { ActionCellButton, ActionCellDropdown } from './action-cell-triggers';
import { ActionConfirmationModal } from './action-confirmation-modal';
import { DEFAULT_OPTIONS } from './constants';
import type {
  Action,
  ActionCellTriggerProps,
  ActionColumnOptions,
} from './types';
import { preprocessActions } from './utils';

export const actionCell = <TData,>(
  actions: Action<TData>[],
  options?: ActionColumnOptions,
) => {
  const processedActions = preprocessActions(actions) as RequiredDefined<
    Action<TData>,
    'action' | 'isActive'
  >[];
  const mergedOptions = { ...DEFAULT_OPTIONS, ...(options ?? {}) };

  // eslint-disable-next-line react/display-name
  return ({ row }: { row: Row<TData> }) => {
    const state = row.original;
    const [pendingActions, setPendingActions] = useState<
      Record<string, boolean>
    >({});
    const [modalTargets, setModalTargets] = useState<
      Record<string, { state: TData } | undefined>
    >({});

    const setModalOpen = (key: string) => (value: boolean) =>
      setModalTargets((prev) => ({
        ...prev,
        [key]: value ? { state } : undefined,
      }));

    const isModalOpen = (key: string) => !!modalTargets[key];

    const handleAction = async (
      action: (typeof processedActions)[number],
      target: TData,
    ) => {
      if (pendingActions[action.key]) {
        return;
      }

      setPendingActions((prev) => ({ ...prev, [action.key]: true }));

      try {
        const notifications =
          typeof action.notifications === 'function'
            ? action.notifications(target)
            : action.notifications;
        const promise = action.action(target);

        if (notifications) {
          toast.promise(promise, {
            loading: notifications.pending,
            success: notifications.success,
            error: notifications.error,
            description: notifications.description,
          });
        }

        await promise;
        action.onSuccess?.(target);
      } catch (error) {
        action.onError?.(target, error);
      } finally {
        setPendingActions((prev) => ({ ...prev, [action.key]: false }));
      }
    };

    const activeActions = processedActions.filter(({ isActive }) =>
      isActive(state),
    );

    const actionOnSelects = activeActions.reduce(
      (acc, action) => {
        acc[action.key] = action.modal
          ? () => setModalOpen(action.key)(true)
          : () => void handleAction(action, state);
        return acc;
      },
      {} as Record<string, () => void>,
    );

    const modalActions = processedActions
      .filter(({ modal }) => !!modal)
      .map((action) => ({
        ...action,
        action: (target: TData) => handleAction(action, target),
      }));

    return (
      <>
        <ActionTrigger
          actions={activeActions}
          actionOnSelects={actionOnSelects}
          pendingActions={pendingActions}
          options={mergedOptions}
        />

        {modalActions.map((action) => (
          <ActionConfirmationModal
            key={action.key}
            open={isModalOpen(action.key)}
            onOpenChange={setModalOpen(action.key)}
            action={action}
            isPending={pendingActions[action.key] ?? false}
            state={modalTargets[action.key]?.state ?? state}
          />
        ))}
      </>
    );
  };
};

interface ActionTriggerProps<TData> extends ActionCellTriggerProps<TData> {
  options: ActionColumnOptions;
}

// Kept beside the cell factory; this module is not a Fast Refresh boundary.
// eslint-disable-next-line react-refresh/only-export-components
function ActionTrigger<TData>({
  options,
  ...props
}: ActionTriggerProps<TData>) {
  if (options.hideOnEmpty && props.actions.length === 0) {
    return null;
  }

  if (options.singleButton && props.actions.length === 1) {
    return <ActionCellButton {...props} />;
  }

  return <ActionCellDropdown {...props} />;
}
