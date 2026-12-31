import { join } from 'node:path';

import { apiErrorSchema } from '@app/shared-common';
import type { FastifyInstance } from 'fastify';

import { buildApp } from './build-app.ts';

const WEB_ROOT = join(import.meta.dirname, '../test/fixtures/web');

const ONE_YEAR = 'public, max-age=31536000, immutable';

const PAGE_TITLE = 'Page of the test';

describe('FEATURE: web files', () => {
  describe('GIVEN a folder with the built web app', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
      app = await buildApp({ logger: false, databasePath: ':memory:', webRoot: WEB_ROOT });
    });

    afterEach(async () => {
      await app.close();
    });

    it.each(['/main-BVR77T4N.js', '/media/font-4XYWS45G.woff2'])(
      'WHEN %s is asked THEN the browser may keep it for a year',
      async (url) => {
        const response = await app.inject(url);

        expect(response.statusCode).toBe(200);
        expect(response.headers['cache-control']).toBe(ONE_YEAR);
      }
    );

    it.each(['/', '/index.html', '/service-precomposed.js'])(
      'WHEN %s without a hash is asked THEN the browser must ask again each time',
      async (url) => {
        const response = await app.inject(url);

        expect(response.statusCode).toBe(200);
        expect(response.headers['cache-control']).toBe('no-cache');
      }
    );

    it.each(['/en/notes', '/en/notes?from=a.b', '/apix', '/media'])(
      'WHEN the page path %s is asked THEN index.html answers',
      async (url) => {
        const response = await app.inject(url);

        expect(response.statusCode).toBe(200);
        expect(response.headers['cache-control']).toBe('no-cache');
        expect(response.headers['content-type']).toContain('text/html');
        expect(response.body).toContain(PAGE_TITLE);
      }
    );

    it.each(['/', '/en/notes'])('WHEN %s is asked with HEAD THEN it answers 200 without a body', async (url) => {
      const response = await app.inject({ method: 'HEAD', url });

      expect(response.statusCode).toBe(200);
      expect(response.headers['content-type']).toContain('text/html');
      expect(response.body).toBe('');
    });

    it.each(['/api', '/api/', '/api/unknown', '/api%2Funknown', '/missing.js', '/missing%2Ejs', '/.hidden.txt', '/../package.json'])(
      'WHEN the unknown path %s is asked THEN it answers 404 as ApiError',
      async (url) => {
        const response = await app.inject(url);

        const error = apiErrorSchema.parse(response.json());

        expect(response.statusCode).toBe(404);
        expect(error).toMatchObject({ statusCode: 404, code: 'NOT_FOUND', message: 'Not found' });
      }
    );

    it('WHEN a page path is called with POST THEN it answers 404 as ApiError', async () => {
      const response = await app.inject({ method: 'POST', url: '/en/notes' });

      expect(response.json()).toMatchObject({ statusCode: 404, code: 'NOT_FOUND' });
    });
  });

  describe('GIVEN a folder without index.html', () => {
    it('WHEN the app is built THEN it fails and names WEB_ROOT', async () => {
      const building = buildApp({ logger: false, databasePath: ':memory:', webRoot: join(WEB_ROOT, 'media') });

      await expect(building).rejects.toThrow('WEB_ROOT');
    });
  });

  describe('GIVEN no folder', () => {
    it('WHEN a page path is asked THEN it answers 404 as ApiError', async () => {
      const app = await buildApp({ logger: false, databasePath: ':memory:' });

      const response = await app.inject('/');

      expect(response.json()).toMatchObject({ statusCode: 404, code: 'NOT_FOUND' });

      await app.close();
    });
  });
});
