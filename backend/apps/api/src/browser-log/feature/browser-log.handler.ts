import { logger } from '@app/logging';
import type { BrowserLog } from '@app/shared-common';
import type { FastifyReply, FastifyRequest } from 'fastify';

type BrowserLogRoute = {
  readonly Body: BrowserLog;
};

export const handleBrowserLog = (request: FastifyRequest<BrowserLogRoute>, reply: FastifyReply): void => {
  const { level, message, stack, path } = request.body;

  logger[level](message, { source: 'browser', path, stack });
  void reply.code(204).send();
};
