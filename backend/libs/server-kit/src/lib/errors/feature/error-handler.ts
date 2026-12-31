import type { ApiError } from '@app/shared-common';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { toApiError } from '../utils/api-error.util.ts';

const answerError = (error: unknown, request: FastifyRequest, reply: FastifyReply): void => {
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
