import { API_ROUTES, browserLogSchema } from '@app/shared-common';
import rateLimit from '@fastify/rate-limit';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import * as z from 'zod';

import { ERROR_ANSWERS } from '../shared/common/error-answers.const.ts';
import { handleBrowserLog } from './feature/browser-log.handler.ts';

const BODY_LIMIT_BYTES = 16 * 1024;

const response = { 204: z.undefined(), ...ERROR_ANSWERS };
const schema = { body: browserLogSchema, response };

/** One count for all visitors: behind a proxy that is not configured they have the same address anyway. */
const countTogether = (): string => 'all visitors';

export const browserLogRoutes: FastifyPluginAsyncZod = async (app) => {
  await app.register(rateLimit, { max: 60, timeWindow: '1 minute', keyGenerator: countTogether });

  app.post(API_ROUTES.logs, { bodyLimit: BODY_LIMIT_BYTES, schema }, handleBrowserLog);
};
