import { provideHttpClientTesting } from '@angular/common/http/testing';
import type { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { APP_PROVIDERS } from '../../app.config.ts';
import { APP_ROUTES } from '../../app.routes.ts';

/** The real app, with a test in place of the server. */
export const provideTestApp = (): (EnvironmentProviders | Provider)[] => {
  const router = provideRouter(APP_ROUTES, withComponentInputBinding());
  const server = provideHttpClientTesting();

  return [APP_PROVIDERS, router, server];
};
