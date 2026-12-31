import { DOCUMENT, InjectionToken, inject } from '@angular/core';

/** The languages that the visitor set in the browser, the most wanted one first. */
export const BROWSER_LANGUAGES: InjectionToken<string[]> = new InjectionToken<string[]>('BROWSER_LANGUAGES', {
  factory: (): string[] => {
    const languages = inject(DOCUMENT).defaultView?.navigator.languages ?? [];

    return [...languages];
  }
});
