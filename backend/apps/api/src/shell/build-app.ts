import {
  answerFrameworkError,
  closeConnectionsWhenStopping,
  createLogController,
  openDatabase,
  registerErrorHandler,
  wideEventPlugin
} from '@app/server-kit';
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

/** Registers everything and does not listen. The caller closes the app, which closes the database too. */
export const buildApp = async (options: BuildAppOptions): Promise<FastifyInstance> => {
  const { logger, databasePath, appVersion, webRoot } = options;
  const app = fastify({
    logger,
    logController: createLogController(),
    frameworkErrors: answerFrameworkError,
    requestTimeout: REQUEST_TIMEOUT_MS,
    http: HTTP_OPTIONS,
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
