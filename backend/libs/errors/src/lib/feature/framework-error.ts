import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';

import { toApiError } from '../utils/api-error.util.ts';

/**
 * For Fastify's `frameworkErrors`: a malformed address or a parameter that is too long, which no hook and no error handler sees.
 * The answer repeats the address, so no browser may guess that it is a page.
 */
export const answerFrameworkError = (error: FastifyError, request: FastifyRequest, reply: FastifyReply): void => {
  const apiError = toApiError(error, request.id);

  const headers = { 'x-request-id': request.id, 'x-content-type-options': 'nosniff' };

  void reply.code(apiError.statusCode).headers(headers).send(apiError);
};
