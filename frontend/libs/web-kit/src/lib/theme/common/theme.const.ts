import type { ThemeStateModel } from './theme.type.ts';

export const THEME_STATE_INITIAL: ThemeStateModel = { choice: 'system' };

/** Stores the choice alone and not the whole slice, so a broken stored value cannot replace the slice. */
export const THEME_STORAGE_KEY = 'theme.choice';
