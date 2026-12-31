import type { FastifyPluginCallbackZod } from 'fastify-type-provider-zod';
import * as z from 'zod';

import { ERROR_ANSWERS } from '../shared/common/error-answers.const.ts';

const status = z.literal('ok');
const healthSchema = z.object({ status });

type Health = z.infer<typeof healthSchema>;

const HEALTH: Health = { status: 'ok' };

const response = { 200: healthSchema, ...ERROR_ANSWERS };
const schema = { response };

export const healthRoutes: FastifyPluginCallbackZod = (app, _options, done) => {
  // With the level `warn` only a failure writes a line.
  app.get('/health', { logLevel: 'warn', schema }, () => HEALTH);
  done();
};
