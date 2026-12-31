import type { ApiError } from '@app/shared-common';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { HttpException } from '../common/http.exception.ts';
import { toApiError } from '../utils/api-error.util.ts';

const TOO_MANY_REQUESTS = new HttpException(429, 'TOO_MANY_REQUESTS', 'Too many requests');

/** The error of `@fastify/rate-limit` has a status but no code. Only the header tells it from the 429 of an outside service. */
const isOverRateLimit = (error: unknown, reply: FastifyReply): boolean => {
  const isTooMany = error instanceof Error && 'statusCode' in error && error.statusCode === 429;

  return isTooMany && reply.hasHeader('retry-after');
};

const answerError = (thrown: unknown, request: FastifyRequest, reply: FastifyReply): void => {
  const isOverLimit = isOverRateLimit(thrown, reply);
  const error = isOverLimit ? TOO_MANY_REQUESTS : thrown;
  const apiError = toApiError(error, request.id);

  void reply.code(apiError.statusCode).send(apiError);
};

const answerUnknownPath = (request: FastifyRequest, reply: FastifyReply): void => {
  const apiError: ApiError = { statusCode: 404, code: 'NOT_FOUND', message: 'Not found', requestId: request.id };

  void reply.code(404).send(apiError);
};

/** Answers every error, and every unknown path or method, as `ApiError`. */
export const registerErrorHandler = (app: FastifyInstance): void => {
  app.setErrorHandler(answerError);
  app.setNotFoundHandler(answerUnknownPath);
};
