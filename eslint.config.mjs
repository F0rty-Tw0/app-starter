import { recommended, vitest } from 'lint-suite/eslint';

const LAYERS = [
  { sourceTag: 'layer:frontend', onlyDependOnLibsWithTags: ['layer:frontend', 'layer:shared'] },
  { sourceTag: 'layer:backend', onlyDependOnLibsWithTags: ['layer:backend', 'layer:shared'] },
  { sourceTag: 'layer:shared', onlyDependOnLibsWithTags: ['layer:shared'] },
  { sourceTag: 'type:app', onlyDependOnLibsWithTags: ['type:lib'] },
  { sourceTag: 'type:lib', onlyDependOnLibsWithTags: ['type:lib'] }
];

export default [
  ...recommended,
  ...vitest,
  { ignores: ['**/dist', '**/coverage', '**/tmp', '**/.nx', '**/.angular', '**/*.config.{mjs,mts}'] },
  { languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname } } },
  {
    files: ['**/*.{js,ts,mts}'],
    rules: { 'modular-boundaries/modular-boundaries': ['error', { depConstraints: LAYERS }] }
  }
];
