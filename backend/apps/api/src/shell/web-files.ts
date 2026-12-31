import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { API_PREFIX } from '@app/shared-common';
import fastifyStatic from '@fastify/static';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

type AnyPathRoute = {
  readonly Params: Readonly<Record<'*', string>>;
};

const PAGE_FILE = 'index.html';

/** The web build adds a hash of 8 capital letters or digits from 2 to 7, such as `main-BVR77T4N.js`. */
const HASHED_FILE = /-[2-7A-Z]{8}\.[\w.]+$/;

const ONE_YEAR = 'public, max-age=31536000, immutable';

const setCacheHeader = (reply: FastifyReply, path: string): void => {
  const isHashed = HASHED_FILE.test(path);
  const value = isHashed ? ONE_YEAR : 'no-cache';

  reply.header('cache-control', value);
};

const isPagePath = (path: string): boolean => {
  const isApi = path === API_PREFIX || path.startsWith(`${API_PREFIX}/`);

  return !isApi && !path.includes('.');
};

const answerPage = (request: FastifyRequest<AnyPathRoute>, reply: FastifyReply): void => {
  const isPage = isPagePath(`/${request.params['*']}`);

  if (isPage) {
    void reply.sendFile(PAGE_FILE);
  } else {
    reply.callNotFound();
  }
};

/** Serves the built web app. Paths of pages exist only in the browser, so each of them gets `index.html`. */
export const registerWebFiles = async (app: FastifyInstance, webRoot: string): Promise<void> => {
  const root = resolve(webRoot);
  const hasPage = existsSync(join(root, PAGE_FILE));

  if (!hasPage) throw new Error(`WEB_ROOT holds no ${PAGE_FILE}`);

  // One route per file, so that `/*` stays free for the pages.
  await app.register(fastifyStatic, { root, wildcard: false, cacheControl: false, setHeaders: setCacheHeader });
  app.get('/*', answerPage);
};
