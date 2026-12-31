import { SUPPORTED_LANGUAGES } from '@app/shared-common';

const QUERY_AND_FRAGMENT = /[#?].*$/;

/** The same for a page in each language, and whatever its query and its fragment are. */
export const toPagePath = (address: string): string => {
  const path = address.replace(QUERY_AND_FRAGMENT, '');
  const [root = '', firstPart = '', ...otherParts] = path.split('/');
  const isLanguage = SUPPORTED_LANGUAGES.some((language) => language === firstPart);

  if (!isLanguage) return path;

  const parts = [root, ':lang', ...otherParts];

  return parts.join('/');
};
