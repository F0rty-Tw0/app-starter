import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';

import { toApiError } from '../utils/api-error.util.ts';

/** For Fastify's `frameworkErrors`: a malformed address or a too long parameter, which no hook and no error handler sees. */
export const answerFrameworkError = (error: FastifyError, request: FastifyRequest, reply: FastifyReply): void => {
  const apiError = toApiError(error, request.id);

  void reply.code(apiError.statusCode).header('x-request-id', request.id).send(apiError);
};
