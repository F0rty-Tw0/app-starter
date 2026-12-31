import type { Config } from 'eslint/config';
import { fastify } from 'lint-suite/eslint';

import baseConfig from '../eslint.config.ts';

const config: Config[] = [...baseConfig, ...fastify];

export default config;
