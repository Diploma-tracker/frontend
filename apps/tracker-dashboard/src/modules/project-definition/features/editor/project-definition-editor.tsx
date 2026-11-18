import { type ChangeEvent, useState } from 'react';

import { createPaletteAnchorModifier } from '@/shared/components/dnd/palette-anchor-modifier';
import { createPaletteCollisionDetection } from '@/shared/components/dnd/palette-collision';
import { useTranslation } from '@/shared/utils/i18n';
import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { reatomComponent } from '@reatom/react';

import {
  Field,
  FieldError,
  FieldLabel,
} from '@repo/ui-kit/components/common/form/field';
import { Input } from '@repo/ui-kit/components/common/form/input';

import {
  PROJECT_FIELDS_DROPPABLE_ID,
  addProjectFieldAction,
  beginProjectFieldDragAction,
  createProjectField,
  definitionReadOnlyAtom,
  endProjectFieldDragAction,
  hasDuplicateRoleIdsAtom,
  projectDefinitionNameAtom,
  projectFieldDragSessionAtom,
  projectFieldsAtom,
  projectRolesAtom,
  reorderProjectFieldsAction,
  setProjectDefinitionNameAction,
} from '../../models';
import {
  AvailableFieldsPanel,
  FieldPropertiesPanel,
  ProjectFieldsDragOverlay,
  ProjectFieldsPanel,
} from '../fields';
import { RoleDefinitionsPanel } from '../roles';

const isPaletteDrag = (data: unknown) =>
  (data as { source?: string } | undefined)?.source === 'palette';

const collisionDetection = createPaletteCollisionDetection(
  isPaletteDrag,
  PROJECT_FIELDS_DROPPABLE_ID,
);

const paletteAnchorModifier = createPaletteAnchorModifier(isPaletteDrag);

export const ProjectDefinitionEditor = reatomComponent(
  function ProjectDefinitionEditor() {
    const { t } = useTranslation();

    const fields = projectFieldsAtom();
    const roles = projectRolesAtom();
    const name = projectDefinitionNameAtom();
    const [isNameTouched, setIsNameTouched] = useState(false);

    const hasUnnamedFieldsOrRoles =
      fields.some((field) => !field.label.trim()) ||
      roles.some((role) => !role.name.trim());
    const isNameInvalid = isNameTouched && !name.trim();
    const hasDuplicateRoleIds = hasDuplicateRoleIdsAtom();
    const readOnly = definitionReadOnlyAtom();
    const showDuplicateRoleWarning =
      !hasUnnamedFieldsOrRoles && hasDuplicateRoleIds;

    const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
      setProjectDefinitionNameAction(event.target.value);
    };
    const handleNameBlur = () => {
      setIsNameTouched(true);
    };

    const sensors = useSensors(
      useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
      useSensor(KeyboardSensor, {
        coordinateGetter: sortableKeyboardCoordinates,
      }),
    );

    const handleDragStart = (event: DragStartEvent) => {
      const { active } = event;
      const data = active.data.current;

      if (data?.source === 'palette') {
        beginProjectFieldDragAction({ source: 'palette', type: data.type });
        return;
      }

      if (data?.source === 'fields') {
        beginProjectFieldDragAction({
          source: 'fields',
          id: String(active.id),
        });
      }
    };

    const handleDragEnd = (event: DragEndEvent) => {
      const { active, over } = event;
      const session = projectFieldDragSessionAtom();

      if (!session || !over) {
        endProjectFieldDragAction(null);
        return;
      }

      if (session.source === 'palette') {
        const index =
          over.id === PROJECT_FIELDS_DROPPABLE_ID
            ? undefined
            : fields.findIndex((field) => field.id === over.id);
        if (index === -1) {
          endProjectFieldDragAction(null);
          return;
        }
        const field = createProjectField(session.type);
        const placed = field ? addProjectFieldAction(field, index) : null;
        endProjectFieldDragAction(placed?.id ?? null);
        return;
      }

      if (active.id === over.id) {
        endProjectFieldDragAction(null);
        return;
      }

      reorderProjectFieldsAction(String(active.id), String(over.id));
      endProjectFieldDragAction(null);
    };

    const handleDragCancel = () => {
      endProjectFieldDragAction(null);
    };

    return (
      <fieldset
        disabled={readOnly}
        className="flex min-w-0 flex-col gap-6"
        inert={readOnly}
      >
        <h1 className="sr-only">{t('projectDefinition.title')}</h1>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <Field
            className="max-w-xl min-w-0 gap-1.5"
            data-invalid={isNameInvalid || undefined}
          >
            <FieldLabel htmlFor="project-definition-name">
              {t('projectDefinition.name.label')}
              <span aria-hidden className="text-destructive">
                *
              </span>
            </FieldLabel>

            <Input
              id="project-definition-name"
              value={name}
              placeholder={t('projectDefinition.name.placeholder')}
              autoComplete="off"
              maxLength={120}
              className="h-11 text-lg font-semibold"
              aria-invalid={isNameInvalid || undefined}
              aria-describedby={
                isNameInvalid ? 'project-definition-name-error' : undefined
              }
              onChange={handleNameChange}
              onBlur={handleNameBlur}
            />

            {isNameInvalid && (
              <FieldError id="project-definition-name-error">
                {t('projectDefinition.name.required')}
              </FieldError>
            )}
          </Field>

          <div className="flex items-center gap-3">
            {hasUnnamedFieldsOrRoles && (
              <p className="text-sm text-destructive">
                {t('projectDefinition.actions.saveDisabledHint')}
              </p>
            )}

            {showDuplicateRoleWarning && (
              <p className="text-sm text-destructive">
                {t('designIntegration.duplicateRoleId')}
              </p>
            )}
          </div>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          modifiers={[paletteAnchorModifier]}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)_340px]">
            <AvailableFieldsPanel />
            <ProjectFieldsPanel />
            <FieldPropertiesPanel />

            <div className="min-w-0 xl:col-start-2 xl:row-start-2">
              <RoleDefinitionsPanel />
            </div>
          </div>

          <ProjectFieldsDragOverlay />
        </DndContext>
      </fieldset>
    );
  },
  'ProjectDefinitionEditor',
);
