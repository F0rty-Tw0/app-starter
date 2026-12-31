import type { ApiError } from '@app/shared-common';

import { HttpException } from '../common/http.exception.ts';

type ClientErrorDetails = {
  readonly statusCode: number;
  readonly code?: unknown;
  readonly validation?: unknown;
};

type ClientError = Error & ClientErrorDetails;

type ErrorAnswer = Omit<ApiError, 'requestId'>;

const TOO_MANY_REQUESTS: ErrorAnswer = { statusCode: 429, code: 'TOO_MANY_REQUESTS', message: 'Too many requests' };

const INTERNAL_ERROR: ErrorAnswer = { statusCode: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong' };

const isClientError = (error: unknown): error is ClientError => {
  if (!(error instanceof Error) || !('statusCode' in error)) return false;

  const { statusCode } = error;

  return typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500;
};

const clientErrorCode = ({ code, validation }: ClientError): string => {
  if (validation !== undefined) return 'INVALID_INPUT';

  return typeof code === 'string' ? code : 'REQUEST_FAILED';
};

const answerFor = (error: unknown): ErrorAnswer => {
  if (error instanceof HttpException) return error;

  const isClient = isClientError(error);

  if (!isClient) return INTERNAL_ERROR;

  if (error.statusCode === 429) return TOO_MANY_REQUESTS;

  const code = clientErrorCode(error);
  const answer: ErrorAnswer = { statusCode: error.statusCode, code, message: error.message };

  return answer;
};

/** The answer for anything that was thrown. The text of an unknown error never reaches the visitor. */
export const toApiError = (error: unknown, requestId: string): ApiError => {
  const { statusCode, code, message } = answerFor(error);
  const apiError: ApiError = { statusCode, code, message, requestId };

  return apiError;
};
