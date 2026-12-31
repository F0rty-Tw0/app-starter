import type { FastifyBaseLogger } from 'fastify';
import { pino } from 'pino';

import type { LogCapture } from '../../test/common/log-capture.type.ts';
import { captureLogs } from '../../test/utils/log-capture.spec.util.ts';
import { createLoggerOptions } from '../utils/logger-options.util.ts';
import { logger, runWithLogger, useAppLogger } from './logger.ts';

const ANY_NUMBER: unknown = expect.any(Number);

describe('FEATURE: logger', () => {
  let logs: LogCapture;
  let appLogger: FastifyBaseLogger;

  beforeEach(() => {
    logs = captureLogs();
    appLogger = pino(createLoggerOptions({ level: 'debug', service: 'Test' }), logs.stream);
    useAppLogger(appLogger);
  });

  describe('GIVEN code outside a request', () => {
    it.each(['debug', 'info', 'warn', 'error'] as const)(
      'WHEN %s is called THEN one line of that level has no request id',
      (level) => {
        logger[level]('hello', { noteId: 7 });

        expect(logs.lines()).toStrictEqual([{ level, time: ANY_NUMBER, service: 'Test', noteId: 7, msg: 'hello' }]);
      }
    );

    it('WHEN a field has a name that the logger writes itself THEN it stands only once in the line', () => {
      logger.info('hello', { service: 'other', msg: 'other', level: 'other' });

      expect(logs.texts.join('')).not.toContain('other');
    });
  });

  describe('GIVEN code inside a request', () => {
    it('WHEN a line is written after a wait THEN it has the request id', async () => {
      const written = Promise.withResolvers<undefined>();
      const writeLater = async (): Promise<void> => {
        await Promise.resolve();
        logger.info('hello');
        written.resolve(undefined);
      };

      runWithLogger(appLogger.child({ requestId: 'r1' }), () => void writeLater());
      await written.promise;

      expect(logs.lines()).toMatchObject([{ requestId: 'r1', msg: 'hello' }]);
    });
  });
});
