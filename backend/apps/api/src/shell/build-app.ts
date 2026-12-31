import { openDatabase } from '@app/database';
import { answerFrameworkError, registerErrorHandler } from '@app/errors';
import { closeConnectionsWhenStopping } from '@app/lifecycle';
import { createLogController, wideEventPlugin } from '@app/logging';
import { API_PREFIX } from '@app/shared-common';
import fastify from 'fastify';
import type { FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';

import { browserLogRoutes } from '../browser-log/routes.ts';
import { healthRoutes } from '../health/routes.ts';
import { notesRoutes } from '../notes/routes.ts';
import { SCHEMA_STEPS } from '../shared/data-access/schema-steps.ts';
import type { BuildAppOptions } from './common/build-app.type.ts';
import { registerSecurityHeaders } from './security-headers.ts';
import { registerWebFiles } from './web-files.ts';

/** How long a request may take to arrive. It does not limit a handler. */
const REQUEST_TIMEOUT_MS = 30_000;

/** Node looks this often for requests that took too long. While `headersTimeout` is the longer limit, a body gets that one. */
const HTTP_OPTIONS = { connectionsCheckingInterval: 5000, headersTimeout: REQUEST_TIMEOUT_MS };

/**
 * A client may send its requests without waiting for the answers, and Node starts all of them at once. Without a limit, a few
 * connections that ask for a big file hundreds of times use up the memory. A browser opens a new connection by itself.
 */
const MAX_REQUESTS_PER_CONNECTION = 20;

/** Registers everything and does not listen. The caller closes the app, which closes the database too. */
export const buildApp = async (options: BuildAppOptions): Promise<FastifyInstance> => {
  const { logger, databasePath, appVersion, webRoot } = options;
  const app = fastify({
    logger,
    logController: createLogController(),
    frameworkErrors: answerFrameworkError,
    requestTimeout: REQUEST_TIMEOUT_MS,
    http: HTTP_OPTIONS,
    maxRequestsPerSocket: MAX_REQUESTS_PER_CONNECTION,
    return503OnClosing: false
  });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  registerErrorHandler(app);
  closeConnectionsWhenStopping(app);

  // First, so that every later answer has its line.
  await app.register(wideEventPlugin, { version: appVersion });
  await registerSecurityHeaders(app);

  if (webRoot !== undefined) await registerWebFiles(app, webRoot);

  const database = openDatabase({ path: databasePath, steps: SCHEMA_STEPS });

  app.addHook('onClose', () => database.close());

  await app.register(healthRoutes);
  await app.register(notesRoutes, { prefix: API_PREFIX, database });
  await app.register(browserLogRoutes, { prefix: API_PREFIX });

  return app;
};
