import type { AxiosInstance } from 'axios';
import axios from 'axios';

import type { BackendErrorResponse } from '../types/error';

import type {
  ApiError,
  ApiRequestConfig,
  ApiResponse,
  IApiClient,
} from './interface';

export interface AxiosAdapterConfig {
  baseURL?: string;
}

export class AxiosAdapter implements IApiClient {
  private client: AxiosInstance;

  constructor(config?: AxiosAdapterConfig) {
    this.client = axios.create();

    const baseURL = config?.baseURL;
    if (baseURL) {
      this.setBaseURL(baseURL);
    }
  }

  setBaseURL(baseURL: string): void {
    this.client.defaults.baseURL = baseURL;
  }

  setToken(token: string): void {
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  removeToken(): void {
    delete this.client.defaults.headers.common['Authorization'];
  }

  async request<T>(
    url: string,
    config: ApiRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.request({
        url,
        method: config.method || 'GET',
        data: config.data,
        params: config.params,
        headers: config.headers,
        validateStatus: (status) =>
          (status >= 200 && status < 300) ||
          (config.acceptNotModified === true && status === 304),
      });

      return {
        ok: true,
        data: response.data,
        error: null,
        status: response.status,
        headers: Object.fromEntries(
          Object.entries(response.headers).map(([key, value]) => [
            key,
            String(value),
          ]),
        ),
      };
    } catch (e) {
      return { ok: false, data: null, error: this.handleError(e) };
    }
  }

  private handleError(error: unknown): ApiError {
    if (axios.isAxiosError(error) && error.response) {
      const backendData = error.response.data as BackendErrorResponse;

      return {
        message: backendData.detail || 'Server Error',
        status: backendData.status_code || error.response.status,
        extra: backendData.extra || {},
      };
    }

    return {
      message: error instanceof Error ? error.message : 'Unknown Network Error',
      status: 0,
      extra: {},
    };
  }
}
