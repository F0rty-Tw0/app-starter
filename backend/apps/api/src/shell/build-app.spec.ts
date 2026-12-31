import type { FastifyInstance } from 'fastify';

import { buildApp } from './build-app.ts';

describe('FEATURE: build app', () => {
  describe('GIVEN the wired app', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
      app = await buildApp({ logger: false });
    });

    afterEach(async () => {
      await app.close();
    });

    it('WHEN the health route is called THEN it answers ok', async () => {
      const response = await app.inject('/health');

      expect(response.json()).toStrictEqual({ status: 'ok' });
    });
  });
});
