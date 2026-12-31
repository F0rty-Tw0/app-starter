import type { FastifyInstance } from 'fastify';

import { buildApp } from './build-app.ts';

const POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'"
];

describe('FEATURE: security headers', () => {
  describe('GIVEN the whole app', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
      app = await buildApp({ logger: false, databasePath: ':memory:' });
    });

    afterEach(async () => {
      await app.close();
    });

    it.each(['/health', '/api/notes', '/api/unknown'])('WHEN %s answers THEN it has exactly our content policy', async (url) => {
      const response = await app.inject(url);

      const policy = String(response.headers['content-security-policy']);

      expect(policy.split(';')).toStrictEqual(POLICY);
    });

    it('WHEN a route answers THEN the other headers of helmet are there', async () => {
      const response = await app.inject('/health');

      expect(response.headers).toMatchObject({ 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' });
    });
  });
});
