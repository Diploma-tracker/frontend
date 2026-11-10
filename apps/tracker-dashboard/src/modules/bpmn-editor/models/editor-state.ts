import type { JsonSchema, Layout } from '@jsonforms/core';
import { atom } from '@reatom/core';

export type BpmnRoleOption = { id: string; name: string };
export type BpmnFormOption = {
  id: string;
  name: string;
  preview: { schema: JsonSchema; uischema: Layout } | null;
};

export const bpmnSourceAtom = atom('', 'bpmnEditor.source');
export const bpmnLoadVersionAtom = atom(0, 'bpmnEditor.loadVersion');
export const bpmnReadOnlyAtom = atom(false, 'bpmnEditor.readOnly');
export const bpmnChangesAtom = atom(0, 'bpmnEditor.changes');
export const bpmnRoleOptionsAtom = atom<BpmnRoleOption[]>(
  [],
  'bpmnEditor.roles',
);
export const bpmnFormOptionsAtom = atom<BpmnFormOption[]>(
  [],
  'bpmnEditor.forms',
);

let createFormHandler: (() => void) | undefined;
export const setBpmnFormCreationHandler = (
  handler: (() => void) | undefined,
): void => {
  createFormHandler = handler;
};
export const requestBpmnFormCreation = (): void => {
  if (!bpmnReadOnlyAtom()) createFormHandler?.();
};
