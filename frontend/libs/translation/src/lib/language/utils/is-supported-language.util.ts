import { SUPPORTED_LANGUAGES } from '@app/shared-common';
import type { SupportedLanguage } from '@app/shared-common';

export const isSupportedLanguage = (value: unknown): value is SupportedLanguage =>
  SUPPORTED_LANGUAGES.some((language) => language === value);
