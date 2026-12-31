import { AsyncLocalStorage } from 'node:async_hooks';

import type { FastifyBaseLogger } from 'fastify';
import { pino } from 'pino';

import { createLoggerOptions } from '../utils/logger-options.util.ts';

export const requestLoggerStorage = new AsyncLocalStorage<FastifyBaseLogger>();

const createStartLogger = (service: string): FastifyBaseLogger => {
  const options = createLoggerOptions({ level: 'info', service });

  return pino(options);
};

let baseLogger = createStartLogger('server');

export const getBaseLogger = (): FastifyBaseLogger => baseLogger;

export const setBaseLogger = (logger: FastifyBaseLogger): void => {
  baseLogger = logger;
};

/** Names the app in the lines that are written before it is built. Call it first, because a built app brings its own logger. */
export const setServiceName = (service: string): void => {
  baseLogger = createStartLogger(service);
};
