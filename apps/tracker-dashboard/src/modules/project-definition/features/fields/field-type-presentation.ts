import type { ElementType } from 'react';

import { k } from '@/shared/utils/i18n';
import {
  CheckCircleIcon,
  HashIcon,
  MedalIcon,
  PaperclipIcon,
  TextTIcon,
} from '@phosphor-icons/react';

import type { ProjectFieldIcon } from '@repo/api/project-definition/model';

const icons: Record<ProjectFieldIcon, ElementType> = {
  type: TextTIcon,
  hash: HashIcon,
  'check-circle': CheckCircleIcon,
  paperclip: PaperclipIcon,
  award: MedalIcon,
};
export const projectFieldIcon = (
  icon: ProjectFieldIcon | undefined,
): ElementType => (icon ? (icons[icon] ?? TextTIcon) : TextTIcon);
export const fieldTypeLabelKeys: Readonly<Record<string, string | undefined>> =
  {
    string: k('projectDefinition.types.string'),
    integer: k('projectDefinition.types.number'),
    bool: k('projectDefinition.types.bool'),
    grade: k('projectDefinition.types.grade'),
    file: k('designIntegration.file'),
  };
