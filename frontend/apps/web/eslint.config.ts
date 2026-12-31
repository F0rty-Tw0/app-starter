import type { Config } from 'eslint/config';
import { playwright } from 'lint-suite/eslint';

import frontendConfig from '../../eslint.config.ts';

// Angular's test compiler and the emitted helpers need these; no source file names them.
const IMPLICIT_DEPENDENCIES = ['@angular/compiler', 'tslib'];

// The whole-app tests assert through methods of their page objects, such as `appPage.expectTitle()`.
const PAGE_ASSERTIONS = { assertFunctionPatterns: ['^expect[A-Z]'] };

const config: Config[] = [
  ...frontendConfig,
  ...playwright,
  {
    files: ['**/*.e2e.ts'],
    rules: {
      'playwright/expect-expect': ['error', PAGE_ASSERTIONS],
      'playwright/prefer-ending-with-an-expect': ['error', PAGE_ASSERTIONS]
    }
  },
  // The start of the dev server is in no tsconfig.
  { languageOptions: { parserOptions: { projectService: { allowDefaultProject: ['frontend/apps/web/*.mjs'] } } } },
  {
    files: ['**/package.json'],
    rules: { 'modular-boundaries/dependency-checks': ['error', { ignoredDependencies: IMPLICIT_DEPENDENCIES }] }
  }
];

export default config;
