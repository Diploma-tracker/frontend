import { action, atom, computed, isDeepEqual } from '@reatom/core';

import type { ProjectFieldTypeDescriptor } from './types';

/** Data only: backend keys, schemas, and explicitly available defaults. */
export const fieldCatalogAtom = atom<readonly ProjectFieldTypeDescriptor[]>(
  [],
  'projectDefinition.fieldCatalog',
);
const fieldTypesByType = computed(
  () => new Map(fieldCatalogAtom().map((entry) => [entry.type, entry])),
  'projectDefinition.fieldTypesByType',
);
export const getProjectFieldType = (type: string) =>
  fieldTypesByType().get(type);

export const configureFieldCatalog = action(
  (catalog: readonly ProjectFieldTypeDescriptor[]) => {
    // Detach inputs without turning identical configuration into a reactive write.
    if (!isDeepEqual(fieldCatalogAtom(), catalog))
      fieldCatalogAtom.set(structuredClone(catalog));
  },
  'projectDefinition.configureCatalog',
);
