import type { LanguageStateModel } from './language.type.ts';

export const LANGUAGE_STATE_INITIAL: LanguageStateModel = { choice: null };

/** Stores the choice alone and not the whole slice, so a broken stored value cannot replace the slice. */
export const LANGUAGE_STORAGE_KEY = 'language.choice';
