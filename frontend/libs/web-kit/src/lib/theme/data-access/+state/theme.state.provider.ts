import type { EnvironmentProviders } from '@angular/core';

import { LOCAL_STORAGE_ENGINE, withStorageFeature } from '@ngxs/storage-plugin';
import { provideStates } from '@ngxs/store';

import { THEME_STORAGE_KEY } from '../../common/theme.const.ts';
import { ThemeState } from './theme.state.ts';

export const provideThemeState = (): EnvironmentProviders => {
  const storage = withStorageFeature([{ key: THEME_STORAGE_KEY, engine: LOCAL_STORAGE_ENGINE }]);

  return provideStates([ThemeState], storage);
};
