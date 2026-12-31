import { pino } from 'pino';

import { captureLogs } from '../../test/utils/log-capture.spec.util.ts';
import { createLoggerOptions } from './logger-options.util.ts';

const ANY_NUMBER: unknown = expect.any(Number);

describe('FEATURE: logger options', () => {
  describe('GIVEN a logger made with the options', () => {
    it('WHEN it writes a line THEN the line has level, time, service and message and nothing else', () => {
      const logs = captureLogs();
      const log = pino(createLoggerOptions({ level: 'info', service: 'Test' }), logs.stream);

      log.warn('hello');

      expect(logs.lines()).toStrictEqual([{ level: 'warn', time: ANY_NUMBER, service: 'Test', msg: 'hello' }]);
    });

    it('WHEN a line is below the level THEN it is not written', () => {
      const logs = captureLogs();
      const log = pino(createLoggerOptions({ level: 'warn', service: 'Test' }), logs.stream);

      log.info('hello');

      expect(logs.texts).toStrictEqual([]);
    });

    it('WHEN message and field hold an address THEN both are hidden', () => {
      const logs = captureLogs();
      const log = pino(createLoggerOptions({ level: 'info', service: 'Test' }), logs.stream);

      log.info({ from: 'a@b.dk' }, 'sent\nto c@d.dk');

      expect(logs.lines()).toMatchObject([{ from: '[email]', msg: 'sent\nto [email]' }]);
    });

    it('WHEN the field `error` is an error THEN its type and message are in the line', () => {
      const logs = captureLogs();
      const log = pino(createLoggerOptions({ level: 'info', service: 'Test' }), logs.stream);

      log.error({ error: new RangeError('too far') }, 'failed');

      const error = { type: 'RangeError', message: 'too far' };

      expect(logs.lines()).toMatchObject([{ error }]);
    });

    it('WHEN the field `error` is a text THEN it stays', () => {
      const logs = captureLogs();
      const log = pino(createLoggerOptions({ level: 'info', service: 'Test' }), logs.stream);

      log.error({ error: 'too far' }, 'failed');

      expect(logs.lines()).toMatchObject([{ error: 'too far' }]);
    });
  });
});
