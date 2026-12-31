import frontendConfig from '../../eslint.config.mjs';

// Angular's test compiler and the emitted helpers need these; no source file names them.
const IMPLICIT_DEPENDENCIES = ['@angular/compiler', 'tslib'];

export default [
  ...frontendConfig,
  {
    files: ['**/package.json'],
    rules: { 'modular-boundaries/dependency-checks': ['error', { ignoredDependencies: IMPLICIT_DEPENDENCIES }] }
  }
];
