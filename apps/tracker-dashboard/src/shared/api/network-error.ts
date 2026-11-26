import type { ApiError } from '@repo/api';

export const networkError = (): ApiError => ({
  status: 0,
  message: '',
  extra: {},
});
