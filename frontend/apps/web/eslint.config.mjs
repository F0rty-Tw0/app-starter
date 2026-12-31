import frontendConfig from '../../eslint.config.mjs';

// Angular's test compiler and the emitted helpers need these; no source file names them.
const IMPLICIT_DEPENDENCIES = ['@angular/compiler', 'tslib'];

export default [
  ...frontendConfig,
  // Start of the dev server: in no tsconfig, like the `*.config.mjs` files.
  { ignores: ['proxy.conf.mjs', 'serve.mjs'] },
  {
    files: ['**/package.json'],
    rules: { 'modular-boundaries/dependency-checks': ['error', { ignoredDependencies: IMPLICIT_DEPENDENCIES }] }
  }
];
