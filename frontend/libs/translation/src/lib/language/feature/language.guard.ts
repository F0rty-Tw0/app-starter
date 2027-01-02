import { inject } from '@angular/core';
import type { CanActivateFn, CanMatchFn } from '@angular/router';

import { map } from 'rxjs';

import { isSupportedLanguage } from '../../utils/is-supported-language.util.ts';
import { LanguageService } from '../domain-logic/language.service.ts';

/** For `canMatch` of the route `:lang`: any other first part, such as `/notes`, is left to the next routes. */
export const languageMatch: CanMatchFn = (_route, [firstPart]) => isSupportedLanguage(firstPart?.path);

/** For `canActivate`: opens the page once its texts are there, in the language of the address, else in the preferred one. */
export const languageGuard: CanActivateFn = (_route, { url }) => {
  const shown$ = inject(LanguageService).showFor$(url);

  return shown$.pipe(map(() => true));
};
