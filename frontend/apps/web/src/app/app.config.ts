import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import type { ApplicationConfig, EnvironmentProviders, Provider } from '@angular/core';
import { TitleStrategy, provideRouter, withComponentInputBinding, withEnabledBlockingInitialNavigation } from '@angular/router';

import { retryReadsInterceptor } from '@app/http';
import { provideErrorHandling } from '@app/monitoring';
import { provideTheme } from '@app/theme';
import { provideTranslation } from '@app/translation';

import { APP_ROUTES } from './app.routes.ts';
import { TEXT_LOADERS } from './config/text-loaders.config.ts';
import { provideAppStore } from './ngxs.config.ts';
import { PageLoadService } from './page-load/domain-logic/page-load.service.ts';
import { PageTitleStrategy } from './page-title/domain-logic/page-title.strategy.ts';

const startPageLoad = (): void => {
  inject(PageLoadService);
};

/** All but the router, because a test starts the first navigation itself. */
export const APP_PROVIDERS: (EnvironmentProviders | Provider)[] = [
  provideBrowserGlobalErrorListeners(),
  provideErrorHandling(),
  provideHttpClient(withInterceptors([retryReadsInterceptor])),
  provideAppStore(),
  provideTheme(),
  provideTranslation(TEXT_LOADERS),
  provideAppInitializer(startPageLoad),
  { provide: TitleStrategy, useExisting: PageTitleStrategy }
];

export const appConfig: ApplicationConfig = {
  providers: [
    APP_PROVIDERS,
    // The first page waits for its texts. Without this the frame shows first, in the default language.
    provideRouter(APP_ROUTES, withComponentInputBinding(), withEnabledBlockingInitialNavigation())
  ]
};
