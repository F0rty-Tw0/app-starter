import { apiErrorSchema } from '@app/shared-common';
import rateLimit from '@fastify/rate-limit';
import fastify from 'fastify';
import type { FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import * as z from 'zod';

import type { LogCapture } from '../../test/common/log-capture.type.ts';
import { captureLogs } from '../../test/utils/log-capture.spec.util.ts';
import { createLogController } from '../../wide-event/feature/log-controller.ts';
import { wideEventPlugin } from '../../wide-event/feature/wide-event.plugin.ts';
import { NotFoundException } from '../common/not-found.exception.ts';
import { registerErrorHandler } from './error-handler.ts';

const NAME = z.string().min(1);
const CAR_SCHEMA = z.object({ name: NAME });
const REFUSED: unknown = expect.stringMatching(/^(?:Request body|Body) is/);

const INTERNAL = { statusCode: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong' };

describe('FEATURE: error handler', () => {
  let logs: LogCapture;
  let app: FastifyInstance;

  beforeEach(async () => {
    logs = captureLogs();
    app = fastify({ logger: logs.logger, logController: createLogController() });
    app.setValidatorCompiler(validatorCompiler);
    app.setSerializerCompiler(serializerCompiler);
    await app.register(wideEventPlugin);
    registerErrorHandler(app);
    const schema = { body: CAR_SCHEMA };

    app.post('/cars', { bodyLimit: 50, schema }, () => 'ok');
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GIVEN input that breaks its schema', () => {
    it('WHEN it is sent THEN the answer is 400 and names the field', async () => {
      const payload = { name: '' };

      const response = await app.inject({ method: 'POST', url: '/cars', payload });

      const answer = apiErrorSchema.parse(response.json());

      expect(response.statusCode).toBe(400);
      expect(answer).toMatchObject({ statusCode: 400, code: 'INVALID_INPUT', requestId: response.headers['x-request-id'] });
      expect(answer.message).toMatch(/^body\/name Too small/);
    });
  });

  describe('GIVEN a body that Fastify refuses', () => {
    it.each([
      { name: 'too big', payload: JSON.stringify({ name: 'a'.repeat(50) }), statusCode: 413, code: 'FST_ERR_CTP_BODY_TOO_LARGE' },
      { name: 'no JSON', payload: '{', statusCode: 400, code: 'FST_ERR_CTP_INVALID_JSON_BODY' }
    ])('WHEN it is $name THEN the answer has status $statusCode and the code of Fastify', async ({ payload, statusCode, code }) => {
      const headers = { 'content-type': 'application/json' };

      const response = await app.inject({ method: 'POST', url: '/cars', payload, headers });

      const answer = apiErrorSchema.parse(response.json());

      expect(response.statusCode).toBe(statusCode);
      expect(answer).toMatchObject({ statusCode, code, message: REFUSED });
    });
  });

  describe('GIVEN a route that throws', () => {
    it('WHEN it throws an exception of our own THEN its status, code and text are sent', async () => {
      app.get('/throw', () => {
        throw new NotFoundException('Car not found');
      });

      const response = await app.inject('/throw');

      expect(response.statusCode).toBe(404);
      expect(response.json()).toStrictEqual({
        statusCode: 404,
        code: 'NOT_FOUND',
        message: 'Car not found',
        requestId: response.headers['x-request-id']
      });
    });

    it.each([
      { name: 'an unknown error', thrown: new Error('secret') },
      { name: 'the refusal of an outside service', thrown: Object.assign(new Error('secret'), { statusCode: 401, code: 'bad_key' }) },
      { name: 'the rate limit of an outside service', thrown: Object.assign(new Error('secret'), { statusCode: 429 }) },
      { name: 'a text', thrown: 'secret' },
      { name: 'nothing', thrown: undefined },
      { name: 'null', thrown: null }
    ])('WHEN it throws $name THEN the answer is 500 without the reason', async ({ thrown }) => {
      app.get('/throw', () => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- a library can throw anything
        throw thrown;
      });

      const response = await app.inject('/throw');

      expect(response.statusCode).toBe(500);
      expect(response.json()).toStrictEqual({ ...INTERNAL, requestId: response.headers['x-request-id'] });
    });

    it('WHEN it throws an unknown error THEN the wide event has the reason', async () => {
      app.get('/throw', async () => Promise.reject(new Error('secret')));

      await app.inject('/throw');

      const error = { message: 'secret' };

      expect(logs.lines()).toMatchObject([{ msg: 'Request', level: 'error', error }]);
    });
  });

  describe('GIVEN a route whose answer breaks its schema', () => {
    it('WHEN it is called THEN the answer is 500 and the wide event has the reason', async () => {
      const okOnly = { 200: CAR_SCHEMA };
      const schema = { response: okOnly };
      const brokenCar = { name: 7 };

      app.get('/car', { schema }, () => brokenCar);

      const response = await app.inject('/car');

      expect(response.statusCode).toBe(500);
      expect(response.json()).toMatchObject(INTERNAL);
      const error = { code: 'FST_ERR_RESPONSE_SERIALIZATION' };

      expect(logs.lines()).toMatchObject([{ error }]);
    });
  });

  describe('GIVEN a route with a rate limit', () => {
    it('WHEN the limit is reached THEN the answer is 429 with our own text', async () => {
      await app.register(rateLimit, { max: 1, timeWindow: 60_000 });
      app.get('/few', () => 'ok');

      await app.inject('/few');
      const response = await app.inject('/few');

      expect(response.statusCode).toBe(429);
      expect(response.json()).toMatchObject({ statusCode: 429, code: 'TOO_MANY_REQUESTS', message: 'Too many requests' });
    });
  });

  describe('GIVEN an address that no route has', () => {
    it.each([
      { name: 'the path is unknown', method: 'GET', url: '/boats' },
      { name: 'the method is unknown', method: 'PUT', url: '/cars' }
    ] as const)('WHEN $name THEN the answer is 404', async ({ method, url }) => {
      const response = await app.inject({ method, url });

      expect(response.statusCode).toBe(404);
      expect(response.json()).toStrictEqual({
        statusCode: 404,
        code: 'NOT_FOUND',
        message: 'Not found',
        requestId: response.headers['x-request-id']
      });
    });
  });
});
