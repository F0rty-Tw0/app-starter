import type { ApiError } from '@app/shared-common';

import { HttpException } from '../common/http.exception.ts';

type FastifyErrorDetails = {
  readonly statusCode: number;
  readonly code: string;
};

type FastifyClientError = Error & FastifyErrorDetails;

type ErrorAnswer = Omit<ApiError, 'requestId'>;

const INTERNAL_ERROR: ErrorAnswer = { statusCode: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong' };

/** Errors of outside services can carry a status too, and their text can hold a key or an address. Only Fastify's codes start like this. */
const FASTIFY_CODE = 'FST_';

const isFastifyClientError = (error: unknown): error is FastifyClientError => {
  if (!(error instanceof Error) || !('statusCode' in error) || !('code' in error)) return false;

  const { statusCode, code } = error;
  const isClientStatus = typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500;

  return isClientStatus && typeof code === 'string' && code.startsWith(FASTIFY_CODE);
};

const answerFor = (error: unknown): ErrorAnswer => {
  if (error instanceof HttpException) return error;

  const isFromFastify = isFastifyClientError(error);

  if (!isFromFastify) return INTERNAL_ERROR;

  const code = error.code === 'FST_ERR_VALIDATION' ? 'INVALID_INPUT' : error.code;
  const answer: ErrorAnswer = { statusCode: error.statusCode, code, message: error.message };

  return answer;
};

/** The answer for anything that was thrown. The text of an unknown error never reaches the visitor. */
export const toApiError = (error: unknown, requestId: string): ApiError => {
  const { statusCode, code, message } = answerFor(error);
  const apiError: ApiError = { statusCode, code, message, requestId };

  return apiError;
};
