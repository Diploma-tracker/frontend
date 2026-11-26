import { networkError } from '@/shared/api/network-error';
import { type AsyncListPagination, asyncList } from '@/shared/model/async-list';
import {
  action,
  atom,
  computed,
  withAbort,
  withAsync,
  wrap,
} from '@reatom/core';

import type { ApiError } from '@repo/api';
import {
  createProjectDefinition,
  listProjectDefinitions,
} from '@repo/api/project-definition';
import type { PaginatedProjectDefinitionsDTO } from '@repo/api/project-definition/model';

import { definitionPublicationStatesAtom } from '../publication/publication-tracking';

export const definitionListActiveAtom = atom(false, 'design.list.active');

export const projectDefinitionList = asyncList<
  AsyncListPagination,
  void,
  PaginatedProjectDefinitionsDTO | null
>(
  {
    noParams: true,
    defaultFilters: { page: 1, pageSize: 10 },
    fetch: async (_, filters) => {
      if (!definitionListActiveAtom()) {
        return null;
      }

      const response = await wrap(
        listProjectDefinitions({
          page: filters.page,
          page_size: filters.pageSize,
        }),
      );

      if (!response.ok) {
        throw new DefinitionRequestError(response.error);
      }

      return response.data;
    },
  },
  'design.definitions',
);

export const definitionListAtom = computed(() => {
  const data = projectDefinitionList.data();

  if (!data) {
    return null;
  }

  const observations = definitionPublicationStatesAtom();
  const items = data.items.map(
    (row) => observations[row.definition_id]?.state ?? row,
  );

  return { ...data, items };
}, 'design.list.rows');

export const createDefinitionRequest = action(
  async (name: string): Promise<string> => {
    const response = await wrap(createProjectDefinition({ name }));

    if (!response.ok) {
      throw new DefinitionRequestError(response.error);
    }

    return response.data.definition_id;
  },
  'design.list.createRequest',
).extend(withAsync({ parseError }), withAbort('manual'));

class DefinitionRequestError extends Error {
  readonly detail: ApiError;

  constructor(detail: ApiError) {
    super('Definition request failed');
    this.detail = detail;
  }
}

function parseError(error: unknown): ApiError {
  return error instanceof DefinitionRequestError
    ? error.detail
    : networkError();
}
