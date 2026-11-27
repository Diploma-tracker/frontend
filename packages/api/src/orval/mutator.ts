import type { AxiosRequestConfig } from 'axios';
import _ from 'lodash';
import { API } from '../api';
import type { ApiRequestConfig, ApiResponse } from '../api/interface';
import { mapKeys, type RequestMapping } from '../utils/map-keys';

export const orvalCustomInstance = async <T>(
  config: AxiosRequestConfig,
  mapping: RequestMapping = {},
): Promise<ApiResponse<T>> => {
  const params = mapKeys(
    config.params,
    _.snakeCase,
    mapping.query,
  ) as ApiRequestConfig['params'];
  const data = mapKeys(config.data, _.snakeCase, mapping.body);

  const response = await API.request<unknown>(config.url ?? '', {
    method: config.method as ApiRequestConfig['method'],
    headers: config.headers as ApiRequestConfig['headers'],
    params,
    data,
  });

  if (!response.ok) return response;

  return {
    ...response,
    data: mapKeys(
      response.data,
      _.camelCase,
      mapping.responses?.[String(response.status)] ??
        mapping.responses?.default,
    ) as T,
  };
};
