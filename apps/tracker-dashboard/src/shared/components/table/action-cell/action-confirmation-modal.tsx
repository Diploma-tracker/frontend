import { ConfirmationModal } from '@/shared/components';

import type { Action } from './types';
import { actionToButton } from './utils';

interface ActionConfirmationModalProps<TData> {
  action: Action<TData>;
  state: TData;
  open: boolean;
  onOpenChange: (value: boolean) => void;
  isPending: boolean;
}

export const ActionConfirmationModal = <TData,>({
  action,
  state,
  open,
  onOpenChange,
  isPending,
}: ActionConfirmationModalProps<TData>) => {
  const modal = action.modal;

  const handleConfirm = async () => {
    await action.action?.(state);
    onOpenChange(false);
  };

  const handleOpenChange = (value: boolean) => {
    if (!isPending) onOpenChange(value);
  };

  const confirmButtonVariant = actionToButton(action.variant, false);

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={handleOpenChange}
      isPending={isPending}
      onConfirm={handleConfirm}
      title={modal?.title}
      description={modal?.description}
      confirmLabel={modal?.confirmLabel}
      cancelLabel={modal?.cancelLabel}
      confirmVariant={confirmButtonVariant.variant}
      confirmIntent={confirmButtonVariant.intent}
    />
  );
};
