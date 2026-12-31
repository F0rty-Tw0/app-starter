import type { FastifyInstance } from 'fastify';

import { buildApp } from '../../shell/build-app.ts';
import type { LogCapture, LogLine } from '../../test/common/log-capture.type.ts';
import { captureLogs } from '../../test/utils/log-capture.spec.util.ts';

const BROWSER_ERROR = { level: 'error', message: 'Broke for a@b.dk', stack: 'Error\n    at main.js:1:1', path: '/en/notes' };

const REQUESTS_PER_MINUTE = 60;

describe('FEATURE: browser log route', () => {
  let logs: LogCapture;
  let app: FastifyInstance;

  beforeEach(async () => {
    logs = captureLogs();
    app = await buildApp({ logger: logs.logger, databasePath: ':memory:' });
  });

  afterEach(async () => {
    await app.close();
  });

  const send = async (body: object, remoteAddress = '10.0.0.1'): Promise<number> => {
    const response = await app.inject({ method: 'POST', url: '/api/logs', body, remoteAddress });

    return response.statusCode;
  };

  const browserLines = (): LogLine[] => logs.lines().filter((line) => line['source'] === 'browser');

  describe('GIVEN an error in the web app', () => {
    it('WHEN it is sent THEN it answers 204 and writes one line without the email address', async () => {
      const statusCode = await send(BROWSER_ERROR);

      expect(statusCode).toBe(204);
      expect(browserLines()).toMatchObject([
        { level: 'error', msg: 'Broke for [email]', stack: BROWSER_ERROR.stack, path: '/en/notes', source: 'browser' }
      ]);
    });
  });

  describe('GIVEN a warning without a stack', () => {
    it('WHEN it is sent THEN the line has the level warn and no stack', async () => {
      await send({ level: 'warn', message: 'Slow', path: '/' });

      const [line] = browserLines();

      expect(line).toMatchObject({ level: 'warn', msg: 'Slow' });
      expect(line).not.toHaveProperty('stack');
    });
  });

  describe('GIVEN input that breaks the contract', () => {
    it('WHEN the level is not allowed THEN it answers 400 and writes no browser line', async () => {
      const statusCode = await send({ ...BROWSER_ERROR, level: 'info' });

      expect(statusCode).toBe(400);
      expect(browserLines()).toStrictEqual([]);
    });

    it('WHEN the body is over 16 KiB THEN it answers 413', async () => {
      const statusCode = await send({ ...BROWSER_ERROR, stack: 'a'.repeat(16 * 1024) });

      expect(statusCode).toBe(413);
    });
  });

  describe('GIVEN 60 lines of different visitors within a minute', () => {
    beforeEach(async () => {
      for (let visitor = 1; visitor <= REQUESTS_PER_MINUTE; visitor++) {
        await send(BROWSER_ERROR, `10.0.0.${visitor}`);
      }
    });

    it('WHEN one more is sent THEN it answers 429 as ApiError and writes no browser line', async () => {
      const response = await app.inject({ method: 'POST', url: '/api/logs', body: BROWSER_ERROR, remoteAddress: '10.0.1.1' });

      expect(response.statusCode).toBe(429);
      expect(response.json()).toMatchObject({ statusCode: 429, code: 'TOO_MANY_REQUESTS', message: 'Too many requests' });
      expect(browserLines()).toHaveLength(REQUESTS_PER_MINUTE);
    });

    it('WHEN another route is called THEN it still answers', async () => {
      const response = await app.inject('/api/notes');

      expect(response.statusCode).toBe(200);
    });
  });
});
