import { isDeepEqual } from '@reatom/core';

import type { FormDefinition, ValidationRule } from './types';

/** Rule IDs belong to the editor, not to saved form content. */
export function sameValidationRules(
  left: readonly ValidationRule[],
  right: readonly ValidationRule[],
): boolean {
  return (
    left.length === right.length &&
    left.every((rule, index) => {
      const other = right[index];
      return (
        other !== undefined &&
        rule.type === other.type &&
        isDeepEqual(rule.field_ids, other.field_ids)
      );
    })
  );
}

export function sameFormContent(
  left: FormDefinition,
  right: FormDefinition,
): boolean {
  return (
    left.id === right.id &&
    left.name === right.name &&
    isDeepEqual(left.fields, right.fields) &&
    isDeepEqual(left.ui, right.ui) &&
    sameValidationRules(left.validation_rules, right.validation_rules)
  );
}
