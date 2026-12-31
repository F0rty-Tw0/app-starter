import { fastify } from 'lint-suite/eslint';

import baseConfig from '../eslint.config.mjs';

export default [...baseConfig, ...fastify];
