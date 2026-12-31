import type { Config } from 'eslint/config';
import { playwright } from 'lint-suite/eslint';

import frontendConfig from '../../eslint.config.ts';

// Angular's test compiler and the emitted helpers need these; no source file names them.
const IMPLICIT_DEPENDENCIES = ['@angular/compiler', 'tslib'];

const config: Config[] = [
  ...frontendConfig,
  ...playwright,
  {
    files: ['**/package.json'],
    rules: { 'modular-boundaries/dependency-checks': ['error', { ignoredDependencies: IMPLICIT_DEPENDENCIES }] }
  }
];

export default config;
