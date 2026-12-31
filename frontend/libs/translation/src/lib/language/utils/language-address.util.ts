import type { SupportedLanguage } from '@app/shared-common';

import { toSupportedLanguage } from './to-supported-language.util.ts';

/** The first part of an address, up to the next part, the matrix parameters, the query or the fragment. */
const FIRST_PART = /^\/([^/;?#]+)/;

export const readLanguage = (address: string): SupportedLanguage | undefined => {
  const firstPart = FIRST_PART.exec(address)?.[1];

  return toSupportedLanguage(firstPart);
};

export const replaceLanguage = (address: string, language: SupportedLanguage): string => address.replace(FIRST_PART, `/${language}`);
