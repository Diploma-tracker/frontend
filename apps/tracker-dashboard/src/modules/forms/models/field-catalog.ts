import { atom } from '@reatom/core';

import type { ProjectFieldDefinition } from './types';

/** Current definition fields with derived preview schemas, supplied by the host. */
export const catalogAtom = atom<readonly ProjectFieldDefinition[]>(
  [],
  'formBuilder.catalog',
);
