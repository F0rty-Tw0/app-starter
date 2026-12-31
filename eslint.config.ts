import { join } from 'node:path';

import { includeIgnoreFile } from 'eslint/config';
import type { Config } from 'eslint/config';
import { recommended, vitest } from 'lint-suite/eslint';

const config: Config[] = [
  ...recommended,
  ...vitest,
  includeIgnoreFile(join(import.meta.dirname, '.gitignore')),
  { languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } } }
];

export default config;
