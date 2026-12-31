import type { SupportedLanguage } from '@app/shared-common';

import type { LoadFailureTexts } from './page-load.type.ts';

const en: LoadFailureTexts = { message: 'The page could not be loaded', action: 'Reload the page' };
const da: LoadFailureTexts = { message: 'Siden kunne ikke hentes', action: 'Genindlæs siden' };

/** In the code and not in the text files, because a text file may be what did not load. */
export const LOAD_FAILURE_TEXTS: Readonly<Record<SupportedLanguage, LoadFailureTexts>> = { en, da };
