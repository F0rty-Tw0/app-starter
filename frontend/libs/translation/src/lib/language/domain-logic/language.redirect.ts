import { inject } from '@angular/core';
import type { RedirectFunction } from '@angular/router';

import { LanguageService } from './language.service.ts';

/** Sends `/` to the start page in the preferred language. The address is relative, so that the query and the fragment stay. */
export const redirectToLanguage: RedirectFunction = () => inject(LanguageService).preferred();
