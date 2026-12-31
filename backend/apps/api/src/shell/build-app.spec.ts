import { once } from 'node:events';
import { connect } from 'node:net';
import { text } from 'node:stream/consumers';
import { setTimeout as wait } from 'node:timers/promises';

import { APP_NAME } from '@app/shared-common';
import type { FastifyInstance } from 'fastify';

import type { LogCapture } from '../test/common/log-capture.type.ts';
import { captureLogs } from '../test/utils/log-capture.spec.util.ts';
import { buildApp } from './build-app.ts';

const NEW_NOTE = '{"text":"Buy milk"}';

const HALF_REQUEST_LINES = [
  'POST /api/notes HTTP/1.1',
  'host: test',
  'content-type: application/json',
  `content-length: ${NEW_NOTE.length}`,
  '',
  NEW_NOTE.slice(0, 5)
];

const HALF_REQUEST = HALF_REQUEST_LINES.join('\r\n');

describe('FEATURE: build app', () => {
  describe('GIVEN the wired app', () => {
    let logs: LogCapture;
    let app: FastifyInstance;

    beforeEach(async () => {
      logs = captureLogs();
      app = await buildApp({ logger: logs.logger, databasePath: ':memory:', appVersion: '1.2.3' });
    });

    afterEach(async () => {
      await app.close();
    });

    it('WHEN the health route is called THEN it answers ok and writes no line', async () => {
      const response = await app.inject('/health');

      expect(response.statusCode).toBe(200);
      expect(response.json()).toStrictEqual({ status: 'ok' });
      expect(logs.lines()).toStrictEqual([]);
    });

    it('WHEN another route is called THEN one line names the app, its version and the request', async () => {
      const response = await app.inject('/api/notes?secret=1');

      expect(logs.lines()).toMatchObject([
        {
          level: 'info',
          service: APP_NAME,
          version: '1.2.3',
          requestId: response.headers['x-request-id'],
          path: '/api/notes',
          route: '/api/notes',
          statusCode: 200,
          msg: 'Request'
        }
      ]);
    });

    it('WHEN a body is not valid JSON THEN it answers 400 as ApiError', async () => {
      const headers = { 'content-type': 'application/json' };

      const response = await app.inject({ method: 'POST', url: '/api/notes', headers, body: '{' });

      expect(response.json()).toMatchObject({ statusCode: 400, requestId: response.headers['x-request-id'] });
    });

    it.each([
      { url: '/%zz', statusCode: 400 },
      { url: `/api/notes/${'a'.repeat(101)}`, statusCode: 414 }
    ])('WHEN Fastify refuses the address $url THEN it answers $statusCode as ApiError', async ({ url, statusCode }) => {
      const response = await app.inject({ method: 'DELETE', url });

      expect(response.statusCode).toBe(statusCode);
      expect(response.json()).toMatchObject({ statusCode, requestId: response.headers['x-request-id'] });
    });

    it('WHEN a route throws an unknown error THEN the visitor does not see its text and the line does', async () => {
      app.get('/api/broken', () => {
        throw new Error('the reason');
      });

      const response = await app.inject('/api/broken');

      expect(response.json()).toMatchObject({ statusCode: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong' });
      const error = { message: 'the reason' };

      expect(logs.lines()).toMatchObject([{ level: 'error', error }]);
    });

    it('WHEN a request arrives slowly THEN it has 30 seconds', () => {
      expect(app.server.requestTimeout).toBe(30_000);
    });
  });

  describe('GIVEN a request whose body is still on its way', () => {
    it('WHEN the app stops THEN the request is saved and answered, its connection ends, and the app closes', async () => {
      const app = await buildApp({ logger: false, databasePath: ':memory:' });
      const url = new URL(await app.listen({ host: '127.0.0.1', port: 0 }));
      const socket = connect(Number(url.port), url.hostname);
      const arrived = once(app.server, 'request');

      socket.write(HALF_REQUEST);
      await arrived;
      const closed = app.close();

      socket.write(NEW_NOTE.slice(5));
      const answer = await text(socket);

      await closed;

      expect(answer).toContain('HTTP/1.1 201 Created');
      expect(answer).toContain('connection: close');
      expect(answer).toContain('"text":"Buy milk"');
    });
  });

  describe('GIVEN a request whose headers are still on their way', () => {
    it('WHEN the app stops THEN the request is answered normally', async () => {
      const app = await buildApp({ logger: false, databasePath: ':memory:' });
      const url = new URL(await app.listen({ host: '127.0.0.1', port: 0 }));
      const socket = connect(Number(url.port), url.hostname);

      socket.write('GET /health HTTP/1.1\r\nhost: test\r\n');
      // Node has no event for a part of the headers. Without any part it would close the connection as unused.
      await wait(100);
      const closed = app.close();

      await wait(20);
      socket.write('\r\n');
      const answer = await text(socket);

      await closed;

      expect(answer).toContain('HTTP/1.1 200 OK');
      expect(answer).toContain('connection: close');
    });
  });
});
