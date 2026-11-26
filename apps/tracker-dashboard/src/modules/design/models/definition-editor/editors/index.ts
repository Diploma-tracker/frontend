import { bpmnEditor } from '@/modules/bpmn-editor';
import { formBuilder } from '@/modules/forms';
import { projectDefinitionEditor } from '@/modules/project-definition';
import { computed, wrap } from '@reatom/core';

import type { ProjectDefinitionSnapshotDTO } from '@repo/api/project-definition/model';

import { bindBpmnEditor } from './bpmn';
import {
  bindFormEditor,
  collectDesignForms,
  formsHaveChanges,
  loadDesignForms,
} from './forms';
import {
  contentFromEditors,
  definitionFromSnapshot,
  formsFromSnapshot,
} from './mapping';
import {
  bindDefinitionEditor,
  bindFieldPreviews,
  resetEditorCatalog,
} from './project-definition';

export * from './forms';
export {
  loadEditorCatalog,
  previewErrorAtom,
  refreshFieldPreviews,
} from './project-definition';

export function loadEditors(snapshot: ProjectDefinitionSnapshotDTO): void {
  projectDefinitionEditor.load(definitionFromSnapshot(snapshot));
  loadDesignForms(formsFromSnapshot(snapshot));
  bpmnEditor.load(snapshot.bpmn_xml);
}

/** Only BPMN XML export requires asynchronous collection. */
export const collectEditors = async () =>
  collectEditorContent(await wrap(bpmnEditor.collect()));

export const collectEditorContent = (xml: string) =>
  contentFromEditors(
    xml,
    projectDefinitionEditor.collect(),
    collectDesignForms(),
  );

export const hasChanges = computed(
  () =>
    projectDefinitionEditor.hasChanges() ||
    formsHaveChanges() ||
    bpmnEditor.hasChanges(),
  'design.hasChanges',
);

export function bindEditors(inputs: {
  readOnly(): boolean;
  hasDraft(): boolean;
}) {
  const bindings = [
    bindDefinitionEditor(inputs.readOnly),
    bindFormEditor(inputs.readOnly),
    bindBpmnEditor(inputs.readOnly),
    bindFieldPreviews(inputs.hasDraft),
  ];
  return {
    unsubscribe() {
      bindings.forEach((binding) => binding.unsubscribe());
    },
  };
}

export function resetEditors(): void {
  resetEditorCatalog();
  loadDesignForms([]);
  projectDefinitionEditor.reset();
  formBuilder.reset();
  bpmnEditor.reset();
}
