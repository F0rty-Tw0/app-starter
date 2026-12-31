import { makeEnvironmentProviders } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';

import type { TextLoaders } from '../../texts/common/texts.type.ts';
import { provideTexts } from '../../texts/domain-logic/texts.provider.ts';
import { provideLanguageState } from '../data-access/+state/language.state.provider.ts';

/**
 * Texts in every language of the app. The app also needs `provideStore` with `withNgxsStoragePlugin`, and
 * `languageMatch`, `languageGuard` and `redirectToLanguage` in its routes.
 */
export const provideTranslation = (loaders: TextLoaders): EnvironmentProviders => {
  const texts = provideTexts(loaders);
  const state = provideLanguageState();

  return makeEnvironmentProviders([texts, state]);
};
