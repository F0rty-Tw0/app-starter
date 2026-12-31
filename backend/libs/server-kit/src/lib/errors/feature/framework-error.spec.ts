import fastify from 'fastify';
import type { FastifyInstance } from 'fastify';

import { wideEventPlugin } from '../../wide-event/feature/wide-event.plugin.ts';
import { answerFrameworkError } from './framework-error.ts';

const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/;

describe('FEATURE: framework error', () => {
  describe('GIVEN an app that uses it for framework errors', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
      app = fastify({ frameworkErrors: answerFrameworkError });
      await app.register(wideEventPlugin);
      app.get('/cars/:id', () => 'Saab');
    });

    afterEach(async () => {
      await app.close();
    });

    it.each([
      { name: 'is malformed', url: '/%zz', statusCode: 400, code: 'FST_ERR_BAD_URL' },
      {
        name: 'has a parameter over 100 characters',
        url: `/cars/${'a'.repeat(101)}`,
        statusCode: 414,
        code: 'FST_ERR_MAX_PARAM_LENGTH'
      }
    ])('WHEN the address $name THEN the answer is $statusCode with the request id', async ({ url, statusCode, code }) => {
      const response = await app.inject(url);

      const requestId = response.headers['x-request-id'];
      const message: unknown = expect.stringContaining(url);

      expect(response.statusCode).toBe(statusCode);
      expect(requestId).toMatch(UUID);
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.json()).toStrictEqual({ statusCode, code, message, requestId });
    });
  });
});
