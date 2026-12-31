import { recommended, vitest } from 'lint-suite/eslint';

export default [
  ...recommended,
  ...vitest,
  { ignores: ['**/dist', '**/coverage', '**/tmp', '**/.nx', '**/.angular', '**/*.config.{mjs,mts}'] },
  { languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } } }
];
