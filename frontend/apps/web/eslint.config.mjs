import { playwright } from 'lint-suite/eslint';

import frontendConfig from '../../eslint.config.mjs';

// Angular's test compiler and the emitted helpers need these; no source file names them.
const IMPLICIT_DEPENDENCIES = ['@angular/compiler', 'tslib'];

// The whole-app tests assert through methods of their page objects, such as `appPage.expectTitle()`.
const PAGE_ASSERTIONS = { assertFunctionPatterns: ['^expect[A-Z]'] };

export default [
  ...frontendConfig,
  ...playwright,
  {
    files: ['**/*.e2e.ts'],
    rules: {
      'playwright/expect-expect': ['warn', PAGE_ASSERTIONS],
      'playwright/prefer-ending-with-an-expect': ['error', PAGE_ASSERTIONS]
    }
  },
  // Start of the dev server: in no tsconfig, like the `*.config.mjs` files.
  { ignores: ['proxy.conf.mjs', 'serve.mjs'] },
  {
    files: ['**/package.json'],
    rules: { 'modular-boundaries/dependency-checks': ['error', { ignoredDependencies: IMPLICIT_DEPENDENCIES }] }
  }
];
