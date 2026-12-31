import { inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';

import { provideThemeState } from '../data-access/+state/theme.state.provider.ts';
import { ThemeService } from './theme.service.ts';

const startTheme = (): void => {
  inject(ThemeService);
};

/** Shows the stored theme from the start. The app also needs `provideStore` with `withNgxsStoragePlugin`. */
export const provideTheme = (): EnvironmentProviders => {
  const state = provideThemeState();
  const start = provideAppInitializer(startTheme);

  return makeEnvironmentProviders([state, start]);
};
