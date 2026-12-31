import { AsyncLocalStorage } from 'node:async_hooks';

import type { FastifyBaseLogger } from 'fastify';
import { pino } from 'pino';

import { createLoggerOptions } from '../utils/logger-options.util.ts';

export const requestLoggerStorage = new AsyncLocalStorage<FastifyBaseLogger>();

const startOptions = createLoggerOptions({ level: 'info', service: 'server' });

let baseLogger: FastifyBaseLogger = pino(startOptions);

export const getBaseLogger = (): FastifyBaseLogger => baseLogger;

export const setBaseLogger = (logger: FastifyBaseLogger): void => {
  baseLogger = logger;
};
