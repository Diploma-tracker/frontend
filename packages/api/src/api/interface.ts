export interface ApiError {
  message: string;
  status: number;
  extra: Record<string, unknown>;
}

export type ApiResponse<T> =
  | {
      ok: true;
      data: T;
      error: null;
      status?: number;
      headers?: Record<string, string>;
    }
  | { ok: false; data: null; error: ApiError };

export interface ApiRequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  data?: unknown;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  acceptNotModified?: boolean;
}

export interface IApiClient {
  request<T>(url: string, config: ApiRequestConfig): Promise<ApiResponse<T>>;
  setBaseURL(baseURL: string): void;
  setToken(token: string): void;
  removeToken(): void;
}
