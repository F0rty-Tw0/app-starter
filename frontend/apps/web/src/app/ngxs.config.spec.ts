import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LanguageService, provideTranslation } from '@app/translation';
import { ThemeService } from '@app/web-kit';
import { LOCAL_STORAGE_ENGINE } from '@ngxs/storage-plugin';
import { Store } from '@ngxs/store';

import { TEXT_LOADERS } from './config/text-loaders.config.ts';
import { provideAppStore } from './ngxs.config.ts';
import { provideTestApp } from './test/utils/provide-test-app.spec.util.ts';

describe('FEATURE: store of the app', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe('GIVEN a visitor who chose a theme and a language earlier', () => {
    it('WHEN the app starts THEN it has both choices', () => {
      localStorage.setItem('theme.choice', '"dark"');
      localStorage.setItem('language.choice', '"da"');
      TestBed.configureTestingModule({ providers: provideTestApp() });

      expect([TestBed.inject(ThemeService).choice(), TestBed.inject(LanguageService).preferred()]).toStrictEqual(['dark', 'da']);
    });
  });

  describe('GIVEN a browser that blocks the local storage', () => {
    beforeEach(() => {
      vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('Access is denied for this document', 'SecurityError');
      });
      TestBed.configureTestingModule({ providers: provideTestApp() });
    });

    it('WHEN the app starts THEN it has the default choices', () => {
      expect([TestBed.inject(ThemeService).choice(), TestBed.inject(LanguageService).preferred()]).toStrictEqual(['system', 'en']);
    });

    it('WHEN a theme is chosen THEN the page has it', () => {
      const theme = TestBed.inject(ThemeService);

      theme.choose('dark');

      expect(theme.choice()).toBe('dark');
    });

    it('WHEN a library names a key of its own THEN it gets no storage', () => {
      expect(TestBed.inject(LOCAL_STORAGE_ENGINE)).toBeNull();
    });
  });

  describe('GIVEN a content policy that forbids to make functions out of texts', () => {
    it('WHEN a state is read for the first time THEN its value comes', () => {
      const refuse = (): never => {
        throw new EvalError('Refused by the content policy');
      };

      // Not the whole app: its start reads the states already. And Angular's test compiler makes functions out of texts
      // too, so the policy starts after it.
      TestBed.configureTestingModule({ providers: [provideAppStore(), provideRouter([]), provideTranslation(TEXT_LOADERS)] });
      TestBed.inject(Store);
      vi.stubGlobal('Function', new Proxy(Function, { construct: refuse }));

      expect(TestBed.inject(LanguageService).preferred()).toBe('en');
    });
  });
});
