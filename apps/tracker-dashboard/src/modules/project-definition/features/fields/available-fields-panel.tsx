import { useTranslation } from '@/shared/utils/i18n';
import { useDraggable } from '@dnd-kit/core';
import { reatomComponent } from '@reatom/react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui-kit/components/common/layout/card';
import { cn } from '@repo/ui-kit/lib/utils';

import {
  type ProjectFieldType,
  addProjectFieldAction,
  createProjectField,
  fieldCatalogAtom,
  getProjectFieldType,
  projectFieldDragId,
} from '../../models';
import { ProjectFieldSquare } from './project-field-square';

interface PaletteItemProps {
  type: ProjectFieldType;
}

/**
 * A field type in the palette: drag it onto the list of fields to add it at
 * the drop position, or click to append it.
 */
const PaletteItem = reatomComponent(function PaletteItem({
  type,
}: PaletteItemProps) {
  const available = getProjectFieldType(type)?.defaultSettings != null;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    disabled: !available,
    id: projectFieldDragId(type),
    data: { source: 'palette', type },
  });

  const handleAdd = () => {
    const field = createProjectField(type);
    if (field) addProjectFieldAction(field);
  };

  return (
    <ProjectFieldSquare
      ref={setNodeRef}
      type={type}
      onClick={available ? handleAdd : undefined}
      className={cn(
        'touch-none transition-colors select-none',
        available
          ? 'cursor-grab hover:bg-accent/50'
          : 'cursor-not-allowed opacity-50',
        isDragging && 'opacity-0',
      )}
      {...attributes}
      {...listeners}
    />
  );
});

export const AvailableFieldsPanel = reatomComponent(
  function AvailableFieldsPanel() {
    const { t } = useTranslation();
    const catalog = fieldCatalogAtom();
    const hasUnavailableTypes =
      catalog.length === 0 ||
      catalog.some((type) => type.defaultSettings === null);

    return (
      <Card className="min-w-0 xl:min-h-[25rem]">
        <CardHeader>
          <CardTitle>{t('projectDefinition.available.title')}</CardTitle>
          <CardDescription>
            {t('projectDefinition.available.description')}
          </CardDescription>
        </CardHeader>

        <CardContent className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] justify-items-center gap-2">
          {catalog.map(({ type }) => (
            <PaletteItem key={type} type={type} />
          ))}
        </CardContent>
        {hasUnavailableTypes && (
          <p role="status" className="px-6 text-sm text-muted-foreground">
            {t('projectDefinition.available.unavailable')}
          </p>
        )}
      </Card>
    );
  },
  'AvailableFieldsPanel',
);
