import { PassThrough } from 'node:stream';

import fastify from 'fastify';
import type { FastifyInstance } from 'fastify';

import type { LogCapture } from '../../test/common/log-capture.type.ts';
import { captureLogs } from '../../test/utils/log-capture.spec.util.ts';
import { createLogController } from './log-controller.ts';
import { wideEventPlugin } from './wide-event.plugin.ts';

const ANY_NUMBER: unknown = expect.any(Number);
const ANY_TEXT: unknown = expect.any(String);
const SECOND_ANSWER = 'The handler answered twice, is a "return reply" missing?';

describe('FEATURE: log controller', () => {
  let logs: LogCapture;
  let app: FastifyInstance;

  beforeEach(() => {
    logs = captureLogs();
    app = fastify({ logger: logs.logger, logController: createLogController() });
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GIVEN an app without the wide event', () => {
    it.each([{ url: '/car' }, { url: '/boom' }, { url: '/boats' }])(
      'WHEN $url is called THEN Fastify writes no line of its own',
      async ({ url }) => {
        app.get('/car', () => 'Saab');
        app.get('/boom', async () => Promise.reject(new Error('no engine')));

        await app.inject(url);

        expect(logs.texts).toStrictEqual([]);
      }
    );
  });

  describe('GIVEN a handler that answers twice', () => {
    beforeEach(async () => {
      await app.register(wideEventPlugin);
      app.get('/twice', (_request, reply) => {
        reply.send('first');
        reply.send('second');
      });
      app.get('/head-first', async (_request, reply) => {
        reply.raw.writeHead(200);

        return Promise.resolve('second');
      });
    });

    it.each([{ route: '/twice' }, { route: '/head-first' }])(
      'WHEN $route is called with a query THEN a warning names method and route, and no line holds the query',
      async ({ route }) => {
        const url = await app.listen({ host: '127.0.0.1', port: 0 });

        // Fastify cuts the connection of `/head-first`, so its request fails.
        await Promise.allSettled([fetch(`${url}${route}?name=secret`)]);
        await vi.waitUntil(() => logs.wideEvents().length > 0);

        const warnings = logs.lines().filter(({ msg }) => msg === SECOND_ANSWER);

        // Fastify reports `/head-first` twice: for the answer and for its own error answer.
        expect(warnings).toContainEqual({
          level: 'warn',
          time: ANY_NUMBER,
          service: 'Test',
          requestId: ANY_TEXT,
          method: 'GET',
          route,
          msg: SECOND_ANSWER
        });
        expect(logs.texts.join('')).not.toContain('secret');
      }
    );
  });

  describe('GIVEN an answer that is a stream', () => {
    it('WHEN the stream breaks after the first part THEN the one line holds the reason', async () => {
      await app.register(wideEventPlugin);
      app.get('/file', (_request, reply) => {
        const file = new PassThrough();

        file.write('first part');
        setTimeout(() => file.destroy(new Error('disk is gone')), 20);

        return reply.send(file);
      });
      const url = await app.listen({ host: '127.0.0.1', port: 0 });
      const response = await fetch(`${url}/file`);

      await expect(response.text()).rejects.toThrow('terminated');
      await vi.waitUntil(() => logs.wideEvents().length > 0);

      const [, ...linesAfterStart] = logs.lines();
      const error = { message: 'disk is gone' };

      expect(linesAfterStart).toMatchObject([{ outcome: 'aborted', error }]);
    });
  });
});
