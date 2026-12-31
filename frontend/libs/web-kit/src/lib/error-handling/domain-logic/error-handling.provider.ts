import { ErrorHandler, makeEnvironmentProviders } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';

import { GlobalErrorHandler } from './global-error-handler.service.ts';

/** Gives every error that no code handled to `BrowserLogger`. */
export const provideErrorHandling = (): EnvironmentProviders =>
  makeEnvironmentProviders([{ provide: ErrorHandler, useExisting: GlobalErrorHandler }]);
