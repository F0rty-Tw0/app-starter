import type { SupportedLanguage } from '@app/shared-common';

import { isSupportedLanguage } from '../../utils/is-supported-language.util.ts';

export const toSupportedLanguage = (value: unknown): SupportedLanguage | undefined => {
  if (isSupportedLanguage(value)) return value;

  return undefined;
};
