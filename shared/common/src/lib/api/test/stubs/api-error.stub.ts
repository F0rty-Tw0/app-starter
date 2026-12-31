import type { ApiError } from '../../api-error.type.ts';

export const API_ERROR_STUB: ApiError = {
  statusCode: 404,
  code: 'NOT_FOUND',
  message: 'Note not found',
  requestId: '0b0f5a52-6f0e-4d5e-9d57-0d3c1c6f3a11'
};
