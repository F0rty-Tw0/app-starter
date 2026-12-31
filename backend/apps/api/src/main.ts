import { closeInTime } from '@app/lifecycle';
import { createLoggerOptions, logger, setServiceName } from '@app/logging';
import { APP_NAME } from '@app/shared-common';
import type { FastifyInstance } from 'fastify';

import { readAppEnv } from './config/app-env.schema.ts';
import { buildApp } from './shell/build-app.ts';

/** Connections that are still open this long after a stop are cut. */
const STOP_DEADLINE_MS = 10_000;

const stop = async (app: FastifyInstance): Promise<void> => {
  try {
    await closeInTime(app, STOP_DEADLINE_MS);
  } catch (error) {
    logger.error('The server did not stop cleanly', { error });
    process.exitCode = 1;
  }
};

const stopOnSignal = (app: FastifyInstance): void => {
  let isStopping = false;

  const handleSignal = (): void => {
    // Ctrl+C can arrive twice: from the terminal, and from the program that started the server.
    if (isStopping) return;

    isStopping = true;
    void stop(app);
  };

  process.on('SIGTERM', handleSignal);
  process.on('SIGINT', handleSignal);
};

const logCrash = (error: Error): void => {
  logger.error('The server crashed', { error });
};

const start = async (): Promise<void> => {
  setServiceName(APP_NAME);
  // Only watches: Node still ends the process with exit code 1.
  process.on('uncaughtExceptionMonitor', logCrash);

  const env = readAppEnv(process.env);
  const app = await buildApp({
    logger: createLoggerOptions({ level: env.LOG_LEVEL, service: APP_NAME }),
    databasePath: env.DATABASE_PATH,
    appVersion: env.APP_VERSION,
    webRoot: env.WEB_ROOT
  });

  stopOnSignal(app);
  await app.listen({ host: env.HOST, port: env.PORT });
};

try {
  await start();
} catch (error) {
  logger.error('The server did not start', { error });
  process.exitCode = 1;
}
