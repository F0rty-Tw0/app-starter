import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';

import { TEXT_LOADERS_STUB } from '../../test/stubs/texts.stub.ts';
import { BROWSER_LANGUAGES } from '../data-access/browser-languages.token.ts';
import { LanguageService } from './language.service.ts';
import { provideTranslation } from './translation.provider.ts';

const STORAGE_KEY = 'language.choice';

@Component({ selector: 'app-page', template: '' })
class PageComponent {}

const startLanguage = (browserLanguages: string[]): LanguageService => {
  const storagePlugin = withNgxsStoragePlugin({ keys: [] });
  const router = provideRouter([{ path: '**', component: PageComponent }]);

  TestBed.configureTestingModule({ providers: [provideStore([], storagePlugin), provideTranslation(TEXT_LOADERS_STUB), router] });
  TestBed.overrideProvider(BROWSER_LANGUAGES, { useValue: browserLanguages });

  return TestBed.inject(LanguageService);
};

describe('FEATURE: language service', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('GIVEN a visitor with a Danish browser', () => {
    it.each([
      { stored: 'null', expected: 'da' },
      { stored: '"en"', expected: 'en' },
      { stored: '"fr"', expected: 'da' }
    ])('WHEN $stored is stored THEN the preferred language is $expected', ({ stored, expected }) => {
      localStorage.setItem(STORAGE_KEY, stored);

      const preferred = startLanguage(['fr', 'da-DK']).preferred();

      expect(preferred).toBe(expected);
    });
  });

  describe('GIVEN a visitor who wants Danish', () => {
    it.each([
      { address: '/en/notes', expected: 'en' },
      { address: '/notes', expected: 'da' }
    ])('WHEN $address is asked for THEN its language is $expected', ({ address, expected }) => {
      const language = startLanguage(['da']).findFor(address);

      expect(language).toBe(expected);
    });
  });

  describe('GIVEN a visitor whose browser has no supported language', () => {
    it('WHEN nothing is stored THEN the preferred language is English', () => {
      const preferred = startLanguage(['fr']).preferred();

      expect(preferred).toBe('en');
    });
  });

  describe('GIVEN an open page with a language in its address', () => {
    let language: LanguageService;

    beforeEach(async () => {
      language = startLanguage(['en']);
      await TestBed.inject(Router).navigateByUrl('/en/notes?sort=new#last');
    });

    it('WHEN nothing is chosen THEN nothing is saved', () => {
      expect(localStorage.getItem(STORAGE_KEY)).not.toBe('"en"');
    });

    it('WHEN Danish is chosen THEN only the first part of the address changes', async () => {
      await language.choose('da');

      expect(TestBed.inject(Router).url).toBe('/da/notes?sort=new#last');
    });

    it('WHEN Danish is chosen THEN the choice is saved', async () => {
      await language.choose('da');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('"da"');
    });
  });

  describe('GIVEN an open page without a language in its address', () => {
    let language: LanguageService;

    beforeEach(async () => {
      language = startLanguage(['en']);
      await TestBed.inject(Router).navigateByUrl('/notes');
    });

    it('WHEN Danish is chosen THEN the address stays', async () => {
      await language.choose('da');

      expect(TestBed.inject(Router).url).toBe('/notes');
    });

    it('WHEN Danish is chosen THEN the page shows Danish', async () => {
      await language.choose('da');

      expect(language.current()).toBe('da');
    });
  });
});
