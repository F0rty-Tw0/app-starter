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
    // The rule does not find the styles of a template that stands inside a component file.
    ignores: ['**/*.ts/**'],
    rules: {
      'lint-suite-angular-template/no-unstyled-classes': [
        'error',
        {
          // The menu styles are here because the rule does not know the include path, so it cannot follow `@use 'components/menu'`.
          globalStyles: ['frontend/libs/styles/src/base.scss', 'frontend/libs/styles/src/components/_menu.scss']
        }
      ]
    }
  }
];

export default config;
