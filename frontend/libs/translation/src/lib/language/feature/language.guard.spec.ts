import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import type { Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';

import { TEXT_LOADERS_STUB } from '../../test/stubs/texts.stub.ts';
import type { TextFile, TextLoaders } from '../../texts/common/texts.type.ts';
import { redirectToLanguage } from '../domain-logic/language.redirect.ts';
import { LanguageService } from '../domain-logic/language.service.ts';
import { provideTranslation } from '../domain-logic/translation.provider.ts';
import { languageGuard, languageMatch } from './language.guard.ts';

const STORAGE_KEY = 'language.choice';

@Component({ selector: 'app-home', template: 'home' })
class HomeComponent {}

@Component({ selector: 'app-notes', template: 'notes' })
class NotesComponent {}

@Component({ selector: 'app-not-found', template: 'not found' })
class NotFoundComponent {}

const PAGES: Routes = [
  { path: '', pathMatch: 'full', component: HomeComponent },
  { path: 'notes', component: NotesComponent },
  { path: '**', component: NotFoundComponent }
];

const ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: redirectToLanguage },
  {
    path: ':lang',
    canMatch: [languageMatch],
    canActivate: [languageGuard],
    children: PAGES
  },
  { path: '**', canActivate: [languageGuard], component: NotFoundComponent }
];

const startApp = (loaders: TextLoaders = TEXT_LOADERS_STUB): void => {
  const storagePlugin = withNgxsStoragePlugin({ keys: [] });

  TestBed.configureTestingModule({ providers: [provideStore([], storagePlugin), provideTranslation(loaders), provideRouter(ROUTES)] });
};

const readPage = (harness: RouterTestingHarness): (string | null | undefined)[] => {
  const language = document.documentElement.lang;
  const text = harness.routeNativeElement?.textContent;

  return [TestBed.inject(Router).url, language, text];
};

describe('FEATURE: language guard', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.lang = '';
  });

  describe('GIVEN a visitor who chose Danish earlier', () => {
    beforeEach(() => {
      localStorage.setItem(STORAGE_KEY, '"da"');
      startApp();
    });

    it.each([
      { address: '/', page: ['/da', 'da', 'home'] },
      { address: '/en/notes', page: ['/en/notes', 'en', 'notes'] },
      { address: '/en/unknown', page: ['/en/unknown', 'en', 'not found'] },
      { address: '/notes', page: ['/notes', 'da', 'not found'] },
      { address: '/fr/notes', page: ['/fr/notes', 'da', 'not found'] }
    ])('WHEN $address opens THEN the page is $page', async ({ address, page }) => {
      const harness = await RouterTestingHarness.create(address);

      expect(readPage(harness)).toStrictEqual(page);
    });

    it('WHEN an English address opens THEN the saved choice stays', async () => {
      await RouterTestingHarness.create('/en/notes');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('"da"');
    });
  });

  describe('GIVEN an open English page', () => {
    it('WHEN Danish is chosen THEN the same page shows in Danish', async () => {
      startApp();
      const harness = await RouterTestingHarness.create('/en/notes');

      await TestBed.inject(LanguageService).choose('da');

      expect(readPage(harness)).toStrictEqual(['/da/notes', 'da', 'notes']);
    });

    it('WHEN the visitor leaves for another English page while Danish loads THEN the page stays English', async () => {
      const danishFile = Promise.withResolvers<TextFile>();

      startApp({ ...TEXT_LOADERS_STUB, da: async () => danishFile.promise });
      const harness = await RouterTestingHarness.create('/en/notes');
      const choice = TestBed.inject(LanguageService).choose('da');

      await harness.navigateByUrl('/en');

      danishFile.resolve({ default: {} });
      await choice;

      expect(readPage(harness)).toStrictEqual(['/en', 'en', 'home']);
    });
  });

  describe('GIVEN Danish texts that do not load', () => {
    it('WHEN Danish is chosen THEN the English page stays', async () => {
      vi.spyOn(console, 'error').mockReturnValue();
      startApp({ ...TEXT_LOADERS_STUB, da: async () => Promise.reject(new Error('Offline')) });
      const harness = await RouterTestingHarness.create('/en/notes');

      await Promise.allSettled([TestBed.inject(LanguageService).choose('da')]);

      expect(readPage(harness)).toStrictEqual(['/en/notes', 'en', 'notes']);
    });
  });
});
