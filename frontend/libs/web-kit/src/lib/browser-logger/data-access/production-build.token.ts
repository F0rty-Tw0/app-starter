import { InjectionToken, isDevMode } from '@angular/core';

export const IS_PRODUCTION_BUILD: InjectionToken<boolean> = new InjectionToken<boolean>('IS_PRODUCTION_BUILD', {
  factory: (): boolean => !isDevMode()
});
