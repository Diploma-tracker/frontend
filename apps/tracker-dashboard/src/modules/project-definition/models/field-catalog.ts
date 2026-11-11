import type { ElementType } from 'react';

import { k } from '@/shared/utils/i18n';
import {
  CheckCircleIcon,
  HashIcon,
  MedalIcon,
  PaperclipIcon,
  TextTIcon,
} from '@phosphor-icons/react';
import { atom, computed } from '@reatom/core';

import type { ProjectFieldIcon } from '@repo/api/project-definition/model';

import type { ProjectFieldType } from './types';

export interface AvailableFieldType {
  type: ProjectFieldType;
  icon: ProjectFieldIcon;
}

/** Backend-owned availability and icon keys, supplied through editor configuration. */
export const availableFieldTypesAtom = atom<readonly AvailableFieldType[]>(
  [],
  'projectDefinition.availableFieldTypes',
);

const fieldTypesByType = computed(
  () => new Map(availableFieldTypesAtom().map((entry) => [entry.type, entry])),
  'projectDefinition.fieldTypesByType',
);

/** Only icon rendering is local; the backend chooses the icon for each type. */
const fieldIcons: Record<ProjectFieldIcon, ElementType> = {
  type: TextTIcon,
  hash: HashIcon,
  'check-circle': CheckCircleIcon,
  paperclip: PaperclipIcon,
  award: MedalIcon,
};

export const projectFieldIcon = (type: ProjectFieldType): ElementType => {
  const icon = fieldTypesByType().get(type)?.icon;
  return icon ? (fieldIcons[icon] ?? TextTIcon) : TextTIcon;
};

export const fieldTypeLabelKeys: Record<ProjectFieldType, string> = {
  string: k('projectDefinition.types.string'),
  integer: k('projectDefinition.types.number'),
  bool: k('projectDefinition.types.bool'),
  grade: k('projectDefinition.types.grade'),
  file: k('designIntegration.file'),
};
