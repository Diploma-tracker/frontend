import { type ChangeEvent, useId } from 'react';

import { useTranslation } from '@/shared/utils/i18n';
import { AsteriskSimpleIcon, TrashIcon } from '@phosphor-icons/react';

import { Button } from '@repo/ui-kit/components/common/data-display/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@repo/ui-kit/components/common/floating/tooltip';
import {
  Field,
  FieldError,
  FieldLabel,
} from '@repo/ui-kit/components/common/form/field';
import { Input } from '@repo/ui-kit/components/common/form/input';

import {
  type ProjectRole,
  removeProjectRoleAction,
  updateProjectRoleAction,
} from '../../models';

interface ProjectRoleRowProps {
  role: ProjectRole;
  isDuplicate: boolean;
}

export function ProjectRoleRow({ role, isDuplicate }: ProjectRoleRowProps) {
  const { t } = useTranslation();
  const id = useId();
  const nameId = `${id}-name`;
  const slotsId = `${id}-slots`;
  const errorId = `${id}-error`;

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    updateProjectRoleAction(role.id, { name: event.target.value });
  };
  const handleSlotsChange = (event: ChangeEvent<HTMLInputElement>) => {
    updateProjectRoleAction(role.id, { slots: Number(event.target.value) });
  };
  const handleRemove = () => {
    removeProjectRoleAction(role.id);
  };

  return (
    <div
      role="group"
      aria-label={role.name.trim() || t('projectDefinition.roles.untitled')}
      className="flex min-w-0 flex-wrap items-end gap-3 rounded-md border p-3"
    >
      <Field
        className="min-w-0 flex-1 basis-40"
        data-invalid={isDuplicate || undefined}
      >
        <FieldLabel htmlFor={nameId}>
          {t('projectDefinition.roles.nameLabel')}
        </FieldLabel>
        <Input
          id={nameId}
          value={role.name}
          autoComplete="off"
          aria-invalid={isDuplicate || undefined}
          aria-describedby={isDuplicate ? errorId : undefined}
          placeholder={t('projectDefinition.roles.namePlaceholder')}
          onChange={handleNameChange}
        />
      </Field>
      <Field className="max-w-24 shrink-0">
        <FieldLabel htmlFor={slotsId}>
          {t('projectDefinition.roles.slotsLabel')}
        </FieldLabel>
        <Input
          id={slotsId}
          type="number"
          min={1}
          step={1}
          value={role.slots}
          onChange={handleSlotsChange}
        />
      </Field>
      {role.required ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              tabIndex={0}
              aria-label={t('projectDefinition.roles.requiredTooltip')}
              className="inline-flex size-9 shrink-0 cursor-default items-center justify-center text-destructive"
            >
              <AsteriskSimpleIcon weight="bold" className="size-3" />
            </span>
          </TooltipTrigger>
          <TooltipContent>
            {t('projectDefinition.roles.requiredTooltip')}
          </TooltipContent>
        </Tooltip>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t('projectDefinition.roles.remove')}
          onClick={handleRemove}
        >
          <TrashIcon />
        </Button>
      )}
      {isDuplicate && (
        <FieldError id={errorId} className="w-full">
          {t('designIntegration.duplicateRoleId')}
        </FieldError>
      )}
    </div>
  );
}
