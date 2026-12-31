import { once } from 'node:events';
import { connect } from 'node:net';
import type { Socket } from 'node:net';
import { setTimeout as wait } from 'node:timers/promises';

import fastify from 'fastify';
import type { FastifyInstance } from 'fastify';

import { logger } from '../../logger/domain-logic/logger.ts';
import type { LogCapture } from '../../test/common/log-capture.type.ts';
import { captureLogs } from '../../test/utils/log-capture.spec.util.ts';
import { trackOperation } from '../domain-logic/track-operation.ts';
import { enrichWideEvent } from '../domain-logic/wide-event.ts';
import { createLogController } from './log-controller.ts';
import { wideEventPlugin } from './wide-event.plugin.ts';

const HTTP_OPTIONS = { connectionsCheckingInterval: 50, headersTimeout: 100 };

const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/;

type Car = {
  readonly name: string;
};

type CarRoute = {
  readonly Body: Car;
};

const JSON_HEADERS = { 'content-type': 'application/json' };

const ANY_NUMBER: unknown = expect.any(Number);

const ANY_TEXT: unknown = expect.any(String);

describe('FEATURE: wide event plugin', () => {
  let logs: LogCapture;
  let app: FastifyInstance;

  beforeEach(async () => {
    logs = captureLogs();
    app = fastify({
      logger: logs.logger,
      logController: createLogController(),
      requestTimeout: 200,
      http: HTTP_OPTIONS
    });
    await app.register(wideEventPlugin, { version: '1.2.3' });
  });

  afterEach(async () => {
    await app.close();
  });

  const listen = async (): Promise<string> => app.listen({ host: '127.0.0.1', port: 0 });

  const openSocket = async (): Promise<Socket> => {
    const url = await listen();
    const { hostname, port } = new URL(url);

    return connect(Number(port), hostname);
  };

  describe('GIVEN a route that answers', () => {
    beforeEach(() => {
      app.get('/cars/:id', () => 'Saab');
    });

    it('WHEN it is called THEN exactly one line holds everything about the request', async () => {
      const headers = { 'user-agent': 'test', 'x-request-id': 'mine', cookie: 'a=1' };

      const response = await app.inject({ url: '/cars/7?name=secret', headers });

      expect(logs.lines()).toStrictEqual([
        {
          level: 'info',
          time: ANY_NUMBER,
          service: 'Test',
          requestId: response.headers['x-request-id'],
          version: '1.2.3',
          method: 'GET',
          path: '/cars/7',
          route: '/cars/:id',
          statusCode: 200,
          durationMs: ANY_NUMBER,
          outcome: 'success',
          userAgent: 'test',
          msg: 'Request'
        }
      ]);
    });

    it('WHEN the visitor sends a request id THEN the answer has a new one', async () => {
      const headers = { 'x-request-id': 'mine', 'request-id': 'mine' };

      const response = await app.inject({ url: '/cars/7', headers });

      expect(response.headers['x-request-id']).toMatch(UUID);
    });

    it('WHEN an unknown path is called THEN the line has no route', async () => {
      await app.inject('/boats');

      expect(logs.lines()).toMatchObject([{ path: '/boats', statusCode: 404, outcome: 'client_error' }]);
      expect(logs.lines()[0]).not.toHaveProperty('route');
    });
  });

  describe('GIVEN a route that reads a body', () => {
    beforeEach(() => {
      app.post<CarRoute>('/cars', async (request) => {
        const { name } = request.body;

        logger.info('Adding');
        enrichWideEvent({ carName: name, statusCode: 999 });
        await wait(name === 'Slow' ? 30 : 1);
        await trackOperation('cars.add', async () => wait(1));
        enrichWideEvent({ carDone: name });

        return name;
      });
    });

    const addCar = async (url: string, name: string): Promise<Response> => {
      const body = JSON.stringify({ name });

      return fetch(`${url}/cars`, { method: 'POST', body, headers: JSON_HEADERS });
    };

    it('WHEN the body arrives in two parts THEN added fields, operations and the request id are in the lines', async () => {
      const socket = await openSocket();

      socket.write(
        'POST /cars HTTP/1.1\r\nhost: a\r\ncontent-type: application/json\r\ncontent-length: 15\r\nconnection: close\r\n\r\n{"name"'
      );
      await wait(50);
      socket.write(':"Saab"}');
      socket.resume();
      await once(socket, 'close');
      await app.close();

      const ownLine = logs.lines().find((line) => line['msg'] === 'Adding');
      const [event, ...others] = logs.wideEvents();

      const operations = [{ name: 'cars.add', durationMs: ANY_NUMBER, isOk: true }];

      expect(others).toStrictEqual([]);
      expect(ownLine).toMatchObject({ requestId: event?.['requestId'] });
      expect(event).toMatchObject({
        statusCode: 200,
        carName: 'Saab',
        carDone: 'Saab',
        operations
      });
    });

    it('WHEN two requests run at the same time THEN each line holds only its own fields', async () => {
      const url = await listen();

      await Promise.all([addCar(url, 'Slow'), addCar(url, 'Fast')]);
      await app.close();

      const events = logs.wideEvents();
      const requestIds = new Set(events.map((event) => event['requestId']));
      const operations = [{ isOk: true }];

      expect(events).toMatchObject([
        { carName: 'Fast', carDone: 'Fast', operations },
        { carName: 'Slow', carDone: 'Slow', operations }
      ]);
      expect(requestIds.size).toBe(2);
    });

    it('WHEN the body is broken THEN code in the error handler can still add fields', async () => {
      app.setErrorHandler(async (_error, _request, reply) => {
        enrichWideEvent({ hint: 'body' });

        return reply.code(400).send('no');
      });
      const url = await listen();

      await fetch(`${url}/cars`, { method: 'POST', body: '{', headers: JSON_HEADERS });
      await app.close();

      const error = { code: 'FST_ERR_CTP_INVALID_JSON_BODY' };

      expect(logs.wideEvents()).toMatchObject([{ statusCode: 400, hint: 'body', error }]);
    });
  });

  describe('GIVEN a route that fails', () => {
    it('WHEN it throws THEN the line has level error and the reason', async () => {
      app.get('/boom', () => {
        throw new TypeError('no engine');
      });

      await app.inject('/boom');

      const error = { type: 'TypeError', message: 'no engine', stack: ANY_TEXT };

      expect(logs.lines()).toMatchObject([{ level: 'error', statusCode: 500, outcome: 'server_error', error }]);
    });
  });

  describe('GIVEN a route that takes a second', () => {
    it('WHEN it answers THEN the line has level warn', async () => {
      app.get('/slow', async () => wait(1010, 'done'));

      await app.inject('/slow');

      expect(logs.lines()).toMatchObject([{ level: 'warn', statusCode: 200, outcome: 'success' }]);
    });
  });

  describe('GIVEN a visitor that leaves', () => {
    it('WHEN the answer is not ready yet THEN one line says aborted and has no status', async () => {
      const reached = Promise.withResolvers<undefined>();
      const release = Promise.withResolvers<string>();

      app.get('/slow', async () => {
        reached.resolve(undefined);

        return release.promise;
      });
      const socket = await openSocket();

      socket.write('GET /slow HTTP/1.1\r\nhost: a\r\n\r\n');
      await reached.promise;
      socket.destroy();
      await vi.waitUntil(() => logs.wideEvents().length > 0);
      release.resolve('late');
      await app.close();

      expect(logs.wideEvents()).toMatchObject([{ level: 'warn', outcome: 'aborted', path: '/slow' }]);
      expect(logs.wideEvents()[0]).not.toHaveProperty('statusCode');
    });

    it('WHEN the body never arrives in time THEN one line says aborted', async () => {
      app.post('/cars', () => 'ok');
      const socket = await openSocket();

      socket.write('POST /cars HTTP/1.1\r\nhost: a\r\ncontent-type: application/json\r\ncontent-length: 15\r\n\r\n{');
      socket.resume();
      await vi.waitUntil(() => logs.wideEvents().length > 0, { timeout: 3000 });
      socket.destroy();
      await app.close();

      expect(logs.wideEvents()).toMatchObject([{ level: 'warn', outcome: 'aborted' }]);
      expect(logs.wideEvents()[0]).not.toHaveProperty('statusCode');
    });
  });

  describe('GIVEN a health route with the log level warn', () => {
    it('WHEN it works THEN there is no line', async () => {
      app.get('/health', { logLevel: 'warn' }, () => 'ok');

      await app.inject('/health');

      expect(logs.texts).toStrictEqual([]);
    });

    it('WHEN it fails THEN there is a line', async () => {
      app.get('/health', { logLevel: 'warn' }, () => {
        throw new Error('no database');
      });

      await app.inject('/health');

      const error = { message: 'no database' };

      expect(logs.lines()).toMatchObject([{ level: 'error', path: '/health', error }]);
    });
  });
});
