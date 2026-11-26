import { userAtom } from '@/modules/user';
import { action, effect, wrap } from '@reatom/core';

import { resetPublicationRequests } from '../publication/publication-actions';
import {
  trackDefinitions,
  untrackDefinitions,
} from '../publication/publication-tracking';
import {
  createDefinitionRequest,
  definitionListActiveAtom,
  projectDefinitionList,
} from './list-state';

let tracking: ReturnType<typeof effect> | undefined;
let trackedIds: string[] = [];

export const startDefinitionList = action(async (): Promise<void> => {
  stopDefinitionList();
  definitionListActiveAtom.set(true);
  const owner = userAtom().id;

  tracking = effect(() => {
    if (userAtom().id !== owner) {
      stopDefinitionList();
      return;
    }

    const data = projectDefinitionList.data();
    const ids = data?.items.map((row) => row.definition_id) ?? [];
    const removed = trackedIds.filter((id) => !ids.includes(id));

    resetPublicationRequests(removed);
    untrackDefinitions(removed);
    trackDefinitions(ids);
    trackedIds = ids;
  }, 'design.list.tracking');

  await wrap(refreshDefinitionList());
}, 'design.list.start');

export const stopDefinitionList = action(() => {
  tracking?.unsubscribe();
  tracking = undefined;
  definitionListActiveAtom.set(false);

  resetPublicationRequests(trackedIds);
  untrackDefinitions(trackedIds);
  trackedIds = [];

  projectDefinitionList.fetch.abort();
  projectDefinitionList.data.reset();
  projectDefinitionList.status.reset();
  projectDefinitionList.fetch.error.set(undefined);
  createDefinitionRequest.abort();
  createDefinitionRequest.error.set(undefined);
}, 'design.list.stop');

export const refreshDefinitionList = action(async (): Promise<void> => {
  if (!definitionListActiveAtom()) return;

  try {
    await wrap(projectDefinitionList.revalidate());
  } catch {
    // asyncList exposes request errors and ignores aborted responses.
  }
}, 'design.list.refresh');

export const changeDefinitionPage = action(
  (page: number, pageSize = projectDefinitionList.filter().pageSize): void => {
    if (
      !definitionListActiveAtom() ||
      !Number.isInteger(page) ||
      !Number.isInteger(pageSize) ||
      page < 1 ||
      pageSize < 1 ||
      pageSize > 100
    ) {
      return;
    }

    projectDefinitionList.fetch.abort();
    projectDefinitionList.data.set(null);
    const filter =
      pageSize === projectDefinitionList.filter().pageSize
        ? { page }
        : { pageSize };

    projectDefinitionList.setFilter(filter);
  },
  'design.list.pageChange',
);
