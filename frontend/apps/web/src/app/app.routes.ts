import type { Route, Routes } from '@angular/router';

import { languageGuard, languageMatch, redirectToLanguage } from '@app/translation';

import { HomeComponent } from './home/feature/home.component.ts';
import { NotFoundComponent } from './not-found/feature/not-found.component.ts';

const NOT_FOUND: Route = { path: '**', title: 'notFound.title', component: NotFoundComponent };

const PAGES: Routes = [
  { path: '', pathMatch: 'full', component: HomeComponent },
  { path: 'notes', loadChildren: async () => import('./notes/notes.routes.ts') },
  NOT_FOUND
];

/** A `title` is a translation key. An address without a language is "page not found" in the preferred language. */
export const APP_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: redirectToLanguage },
  { path: ':lang', canMatch: [languageMatch], canActivate: [languageGuard], children: PAGES },
  { ...NOT_FOUND, canActivate: [languageGuard] }
];
