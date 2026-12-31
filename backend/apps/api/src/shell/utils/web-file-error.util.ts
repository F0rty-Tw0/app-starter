import { HttpException } from '@app/server-kit';

/** What `@fastify/static` refuses because of a header of the request. */
const REFUSALS = new Map<unknown, HttpException>([
  [412, new HttpException(412, 'PRECONDITION_FAILED', 'Precondition failed')],
  [416, new HttpException(416, 'RANGE_NOT_SATISFIABLE', 'Range not satisfiable')]
]);

/** The errors of `@fastify/static` have a status but no code of Fastify, so the error handler would answer 500 to a wrong header. */
export const toWebFileError = (error: Error): Error => {
  const status = 'statusCode' in error ? error.statusCode : undefined;

  return REFUSALS.get(status) ?? error;
};
