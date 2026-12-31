import type { EnvironmentProviders } from '@angular/core';

import { LOCAL_STORAGE_ENGINE, withStorageFeature } from '@ngxs/storage-plugin';
import { provideStates } from '@ngxs/store';

import { LanguageState } from './language.state.ts';

// Stores the choice alone and not the whole slice, so a broken stored value cannot replace the slice.
const STORAGE_KEY = 'language.choice';

export const provideLanguageState = (): EnvironmentProviders => {
  const storage = withStorageFeature([{ key: STORAGE_KEY, engine: LOCAL_STORAGE_ENGINE }]);

  return provideStates([LanguageState], storage);
};
