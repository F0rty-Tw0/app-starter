import type { FastifyBaseLogger } from 'fastify';

import { LOGGER_KEYS } from '../common/logger.const.ts';
import type { LogFields, LogLevel } from '../common/logger.type.ts';
import { getBaseLogger, requestLoggerStorage, setBaseLogger } from '../data-access/logger.store.ts';
import { withoutKeys } from '../utils/without-keys.util.ts';

type LogWriter = (message: string, fields?: LogFields) => void;

type Logger = Readonly<Record<LogLevel, LogWriter>>;

const writeAt = (level: LogLevel): LogWriter => {
  return (message, fields = {}): void => {
    const currentLogger = requestLoggerStorage.getStore() ?? getBaseLogger();
    const ownFields = withoutKeys(fields, LOGGER_KEYS);

    currentLogger[level](ownFields, message);
  };
};

/** Can be called anywhere. Inside a request the line carries the `requestId` of that request. */
export const logger: Logger = {
  debug: writeAt('debug'),
  info: writeAt('info'),
  warn: writeAt('warn'),
  error: writeAt('error')
};

export const useAppLogger = (appLogger: FastifyBaseLogger): void => {
  setBaseLogger(appLogger);
};

export const runWithLogger = (requestLogger: FastifyBaseLogger, work: () => void): void => {
  requestLoggerStorage.run(requestLogger, work);
};
