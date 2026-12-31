import type { EnvironmentProviders } from '@angular/core';

import { LOCAL_STORAGE_ENGINE, withStorageFeature } from '@ngxs/storage-plugin';
import { provideStates } from '@ngxs/store';

import { LANGUAGE_STORAGE_KEY } from '../../common/language.const.ts';
import { LanguageState } from './language.state.ts';

export const provideLanguageState = (): EnvironmentProviders => {
  const storage = withStorageFeature([{ key: LANGUAGE_STORAGE_KEY, engine: LOCAL_STORAGE_ENGINE }]);

  return provideStates([LanguageState], storage);
};
