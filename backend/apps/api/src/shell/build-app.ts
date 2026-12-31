import type { FastifyInstance, FastifyServerOptions } from 'fastify';
import fastify from 'fastify';

const HEALTH = { status: 'ok' };

export const buildApp = async (options: FastifyServerOptions): Promise<FastifyInstance> => {
  const app = fastify(options);

  app.get('/health', () => HEALTH);
  await app.ready();

  return app;
};
