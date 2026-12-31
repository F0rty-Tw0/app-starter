import { stylelint } from 'lint-suite/stylelint';
import type { Config } from 'stylelint';

const presetOverrides = stylelint.overrides ?? [];

const config: Config = {
  ...stylelint,
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  reportUnscopedDisables: true,
  overrides: [
    ...presetOverrides,
    // Components take their colours from the tokens in `frontend/libs/ui/styles`, so no colour names and no hex colours.
    { files: ['frontend/{apps,libs}/*/src/**/*.{scss,ts}'], rules: { 'color-named': 'never', 'color-no-hex': true } }
  ]
};

export default config;
