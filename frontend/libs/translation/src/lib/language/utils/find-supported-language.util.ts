import type { SupportedLanguage } from '@app/shared-common';

import { isSupportedLanguage } from '../../utils/is-supported-language.util.ts';

const toBaseLanguage = (tag: string): string | undefined => tag.toLowerCase().split('-')[0];

/** Finds the first language tag that the app has texts for. The region does not count: `da-DK` gives `da`. */
export const findSupportedLanguage = (tags: string[]): SupportedLanguage | undefined =>
  tags.map(toBaseLanguage).find(isSupportedLanguage);
