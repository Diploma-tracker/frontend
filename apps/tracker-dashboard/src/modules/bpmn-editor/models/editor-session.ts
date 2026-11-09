import { action } from '@reatom/core';

import { getDiagramService, isReadyAtom } from './editor-model';
import {
  type BpmnFormOption,
  type BpmnRoleOption,
  bpmnChangesAtom,
  bpmnFormOptionsAtom,
  bpmnLoadVersionAtom,
  bpmnReadOnlyAtom,
  bpmnRoleOptionsAtom,
  bpmnSourceAtom,
  setBpmnFormCreationHandler,
} from './editor-state';

export type { BpmnFormOption, BpmnRoleOption } from './editor-state';

export type BpmnEditorConfiguration = {
  readOnly: boolean;
  roles: readonly BpmnRoleOption[];
  forms: readonly BpmnFormOption[];
  onCreateForm?: () => void;
};

export interface BpmnEditor {
  load(xml: string): void;
  configure(configuration: BpmnEditorConfiguration): void;
  collect(): Promise<string>;
  /** Reactive read access without exposing the writable change counter. */
  hasChanges(): boolean;
  reset(): void;
}

const load = action((xml: string): void => {
  bpmnChangesAtom.set(0);
  bpmnSourceAtom.set(xml);
  bpmnLoadVersionAtom.set((version) => version + 1);
}, 'bpmnEditor.load');

const configure = action((configuration: BpmnEditorConfiguration): void => {
  bpmnReadOnlyAtom.set(configuration.readOnly);
  bpmnRoleOptionsAtom.set([...configuration.roles]);
  bpmnFormOptionsAtom.set([...configuration.forms]);
  setBpmnFormCreationHandler(configuration.onCreateForm);
}, 'bpmnEditor.configure');

/** Host data/session boundary. Diagram commands and writable state stay internal. */
export const bpmnEditor: BpmnEditor = {
  load,
  configure,
  async collect() {
    // Untouched source, including invalid saved XML, remains lossless.
    if (!bpmnChangesAtom()) return bpmnSourceAtom();
    if (!isReadyAtom()) throw new Error('BPMN editor is not ready');
    const result = await getDiagramService()?.exportXml();
    if (!result?.xml || result.error) throw new Error('BPMN export failed');
    return result.xml;
  },
  hasChanges: () => bpmnChangesAtom() > 0,
  reset: action(() => {
    configure({ readOnly: true, roles: [], forms: [] });
    load('');
  }, 'bpmnEditor.reset'),
};
