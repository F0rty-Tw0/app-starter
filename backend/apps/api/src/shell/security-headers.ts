import helmet from '@fastify/helmet';
import type { FastifyInstance } from 'fastify';

const directives = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  // Angular adds the styles of its components while it runs.
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:'],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"]
};

const contentSecurityPolicy = { useDefaults: false, directives };

/** A copy of this app can run on a main domain, and the domains below it are not its own. */
const strictTransportSecurity = { includeSubDomains: false };

export const registerSecurityHeaders = async (app: FastifyInstance): Promise<void> => {
  await app.register(helmet, { contentSecurityPolicy, strictTransportSecurity });
};
