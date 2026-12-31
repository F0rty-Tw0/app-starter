import type { SupportedLanguage } from '@app/shared-common';
import type { Translation } from '@jsverse/transloco';

/** What `import('./en.json')` gives. */
export type TextFile = {
  readonly default: Translation;
};

/** One `import()` per language, so that a visitor loads only the languages that show. */
export type TextLoaders = Readonly<Record<SupportedLanguage, () => Promise<TextFile>>>;

/** The texts of every language, to compare them. */
export type TextsByLanguage = Readonly<Record<SupportedLanguage, Translation>>;
