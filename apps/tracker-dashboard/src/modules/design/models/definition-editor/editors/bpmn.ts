import { bpmnEditor, isActiveAtom } from '@/modules/bpmn-editor';
import { formBuilder } from '@/modules/forms';
import { effect } from '@reatom/core';

import { activeTabPathAtom, setActiveTab } from '../editor-navigation';
import { collectDesignForms, createDesignForm } from './forms';
import { roleChoices } from './project-definition';

export function bindBpmnEditor(readOnly: () => boolean) {
  const onCreateForm = () => {
    createDesignForm();
    setActiveTab('forms', 'builder', 'build');
  };

  const configuration = effect(() => {
    bpmnEditor.configure({
      readOnly: readOnly(),
      onCreateForm,
      roles: roleChoices(),
      forms: collectDesignForms().map((form) => {
        const preview = formBuilder.preview(form);
        return {
          id: form.id,
          name: form.name,
          preview:
            preview.status === 'ready'
              ? { schema: preview.schema, uischema: preview.uischema }
              : null,
        };
      }),
    });
  }, 'design.bpmnInputs');

  const activity = effect(() => {
    isActiveAtom.set(activeTabPathAtom()[0] === 'bpmn');
  }, 'design.bpmnActivity');

  return {
    unsubscribe() {
      configuration.unsubscribe();
      activity.unsubscribe();
      isActiveAtom.set(false);
    },
  };
}
