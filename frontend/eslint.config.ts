import type { Config } from 'eslint/config';
import { angular, angularTemplate, rxjs } from 'lint-suite/eslint';

import baseConfig from '../eslint.config.ts';

const config: Config[] = [
  ...baseConfig,
  ...rxjs,
  ...angular,
  ...angularTemplate,
  {
    files: ['**/*.html'],
    rules: { 'lint-suite-angular-template/no-unstyled-classes': ['error', { globalStyles: ['frontend/libs/ui/styles/base.scss'] }] }
  }
];

export default config;
