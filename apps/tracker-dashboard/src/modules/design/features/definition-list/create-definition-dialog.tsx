import { type ChangeEvent, type FormEvent, useState } from 'react';

import { useTranslation } from '@/shared/utils/i18n';
import { wrap } from '@reatom/core';
import { reatomComponent } from '@reatom/react';
import { useNavigate } from '@tanstack/react-router';

import { Button } from '@repo/ui-kit/components/common/data-display/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui-kit/components/common/floating/dialog';
import { Input } from '@repo/ui-kit/components/common/form/input';

import { createDefinitionFromList } from '../../models/definition-list/definition-actions';
import { createDefinitionRequest } from '../../models/definition-list/list-state';

interface CreateDefinitionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateDefinitionDialog = reatomComponent(
  function CreateDefinitionDialog({
    open,
    onOpenChange,
  }: CreateDefinitionDialogProps) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const pending = createDefinitionRequest.pending() > 0;
    const error = createDefinitionRequest.error();

    const handleOpenChange = (nextOpen: boolean) => {
      if (!pending) {
        onOpenChange(nextOpen);
      }
    };

    const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
      setName(event.target.value);
    };

    const handleSubmit = wrap(async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const id = await wrap(createDefinitionFromList(name));
      if (!id) {
        return;
      }

      onOpenChange(false);
      setName('');
      await navigate({
        to: '/design/$definitionId',
        params: { definitionId: id },
      });
    });

    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('definitionList.create')}</DialogTitle>

            <DialogDescription>
              {t('definitionList.createDescription')}
            </DialogDescription>
          </DialogHeader>

          <form className="grid gap-3" onSubmit={handleSubmit}>
            <label htmlFor="new-definition-name">
              {t('definitionList.name')}
            </label>

            <Input
              id="new-definition-name"
              autoFocus
              value={name}
              onChange={handleNameChange}
              disabled={pending}
            />

            {error && (
              <p role="alert" className="text-destructive">
                {t('definitionList.actionError')}
              </p>
            )}

            <Button type="submit" disabled={pending}>
              {pending
                ? t('definitionList.working')
                : t('definitionList.create')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    );
  },
);
