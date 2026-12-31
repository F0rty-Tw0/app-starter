import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { constants } from 'node:zlib';

import { API_PREFIX } from '@app/shared-common';
import type { FastifyCompressOptions } from '@fastify/compress';
import fastifyCompress from '@fastify/compress';
import fastifyStatic from '@fastify/static';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import { isHashedFile } from './utils/hashed-file.util.ts';
import { toWebFileError } from './utils/web-file-error.util.ts';

type AnyPathRoute = {
  readonly Params: Readonly<Record<'*', string>>;
};

const PAGE_FILE = 'index.html';

const ONE_YEAR = 'public, max-age=31536000, immutable';

const setCacheHeader = (reply: FastifyReply, path: string): void => {
  const isHashed = isHashedFile(path);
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

/** Passes the error on to the error handler of the app, which makes the answer. */
const passError = (error: Error): never => {
  throw toWebFileError(error);
};

/** With the default level of the plugin, 4, brotli makes the page bigger than gzip does. Above 6 it gets slow and saves little. */
const params = { [constants.BROTLI_PARAM_QUALITY]: 6 };
const brotliOptions = { params };

const COMPRESSION: FastifyCompressOptions = {
  encodings: ['br', 'gzip'],
  brotliOptions,
  globalDecompression: false
};

/** Serves the built web app, compressed. Paths of pages exist only in the browser, so each of them gets `index.html`. */
export const registerWebFiles = async (app: FastifyInstance, webRoot: string): Promise<void> => {
  const root = resolve(webRoot);
  const hasPage = existsSync(join(root, PAGE_FILE));

  if (!hasPage) throw new Error(`WEB_ROOT holds no ${PAGE_FILE}`);

  const serveCompressed = async (web: FastifyInstance): Promise<void> => {
    web.setErrorHandler(passError);
    await web.register(fastifyCompress, COMPRESSION);
    // One route per file, so that `/*` stays free for the pages.
    await web.register(fastifyStatic, { root, wildcard: false, cacheControl: false, setHeaders: setCacheHeader });
    web.get('/*', answerPage);
  };

  // A scope of its own, so that the answers of the API are not compressed.
  await app.register(serveCompressed);
};
