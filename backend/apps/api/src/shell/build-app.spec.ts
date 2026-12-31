import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { text } from 'node:stream/consumers';
import { setTimeout as wait } from 'node:timers/promises';

import { APP_NAME } from '@app/shared-common';
import type { FastifyInstance } from 'fastify';

import type { LogCapture } from '../test/common/log-capture.type.ts';
import { captureLogs } from '../test/utils/log-capture.spec.util.ts';
import { buildApp } from './build-app.ts';

const JSON_HEADERS = { 'content-type': 'application/json' };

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
      app.get('/api/cars', () => 'Saab');

      const response = await app.inject('/api/cars?secret=1');

      expect(logs.lines()).toMatchObject([
        {
          level: 'info',
          service: APP_NAME,
          version: '1.2.3',
          requestId: response.headers['x-request-id'],
          path: '/api/cars',
          route: '/api/cars',
          statusCode: 200,
          msg: 'Request'
        }
      ]);
    });

    it('WHEN a body is not valid JSON THEN it answers 400 as ApiError', async () => {
      const response = await app.inject({ method: 'POST', url: '/api/logs', headers: JSON_HEADERS, body: '{' });

      expect(response.json()).toMatchObject({ statusCode: 400, requestId: response.headers['x-request-id'] });
    });

    it.each([
      { url: '/%zz', statusCode: 400 },
      { url: `/api/cars/${'a'.repeat(101)}`, statusCode: 414 }
    ])('WHEN Fastify refuses the address $url THEN it answers $statusCode as ApiError', async ({ url, statusCode }) => {
      app.get('/api/cars/:id', () => 'Saab');

      const response = await app.inject(url);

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

  describe('GIVEN an app whose time limits are ten times shorter', () => {
    // Node looks for slow requests every 5 seconds. A limit that is still too long lets the first look pass, and the test runs out of time.
    it.concurrent.each([
      { name: 'its headers', part: 'GET /health HTTP/1.1\r\nhost: test\r\n' },
      { name: 'its body', part: 'POST /api/cars HTTP/1.1\r\nhost: test\r\ncontent-length: 9\r\n\r\n{' }
    ])('WHEN a request stops in the middle of $name THEN it is answered with 408', { timeout: 8000 }, async ({ part }) => {
      const app = await buildApp({ logger: false, databasePath: ':memory:' });

      app.post('/api/cars', () => 'Saab');
      app.server.headersTimeout /= 10;
      app.server.requestTimeout /= 10;
      const url = new URL(await app.listen({ host: '127.0.0.1', port: 0 }));
      const socket = connect(Number(url.port), url.hostname);

      socket.write(part);
      const answer = await text(socket);

      await app.close();

      expect(answer).toContain('HTTP/1.1 408');
    });
  });

  describe('GIVEN a client that does not wait for the answers', () => {
    it('WHEN it sends 25 requests at once THEN 20 are answered and 5 are refused', async () => {
      const app = await buildApp({ logger: false, databasePath: ':memory:' });
      const url = new URL(await app.listen({ host: '127.0.0.1', port: 0 }));
      const socket = connect(Number(url.port), url.hostname);

      socket.write('GET /health HTTP/1.1\r\nhost: test\r\n\r\n'.repeat(24));
      socket.write('GET /health HTTP/1.1\r\nhost: test\r\nconnection: close\r\n\r\n');
      const answers = await text(socket);

      await app.close();

      expect(answers.match(/HTTP\/1\.1 200/g)).toHaveLength(20);
      expect(answers.match(/HTTP\/1\.1 503/g)).toHaveLength(5);
    });
  });

  describe('GIVEN a database in a file', () => {
    it('WHEN the app stops THEN the database is closed', async () => {
      const folder = mkdtempSync(join(tmpdir(), 'api-'));
      const app = await buildApp({ logger: false, databasePath: join(folder, 'app.db') });

      await app.close();
      const files = readdirSync(folder);

      rmSync(folder, { recursive: true });

      // SQLite removes `app.db-wal` and `app.db-shm` when the last connection closes.
      expect(files).toStrictEqual(['app.db']);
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
