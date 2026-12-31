import { join } from 'node:path';

import type { FastifyInstance } from 'fastify';

import { buildApp } from './build-app.ts';

const WEB_ROOT = join(import.meta.dirname, '../test/fixtures/web');

const POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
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

    it.each(['/health', '/api/unknown'])('WHEN %s answers THEN it has exactly our content policy', async (url) => {
      const response = await app.inject(url);

      const policy = String(response.headers['content-security-policy']);

      expect(policy.split(';')).toStrictEqual(POLICY);
    });

    it('WHEN a route answers THEN only its own domain must use HTTPS, not the domains below it', async () => {
      const response = await app.inject('/health');

      expect(response.headers['strict-transport-security']).toBe('max-age=31536000');
    });

    it('WHEN a route answers THEN the other headers of helmet are there', async () => {
      const response = await app.inject('/health');

      expect(response.headers).toMatchObject({ 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' });
    });
  });

  describe('GIVEN the whole app with a folder for the web app', () => {
    it('WHEN index.html answers THEN it has exactly our content policy', async () => {
      const app = await buildApp({ logger: false, databasePath: ':memory:', webRoot: WEB_ROOT });

      const response = await app.inject('/');

      await app.close();
      const policy = String(response.headers['content-security-policy']);

      expect(response.headers['content-type']).toContain('text/html');
      expect(policy.split(';')).toStrictEqual(POLICY);
    });
  });
});
