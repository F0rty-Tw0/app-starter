import { TestBed } from '@angular/core/testing';

import { LanguageService } from '@app/translation';
import { ThemeService } from '@app/web-kit';

import { provideTestApp } from './test/utils/provide-test-app.spec.util.ts';

describe('FEATURE: store of the app', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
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

  describe('GIVEN a content policy that forbids to make functions out of texts', () => {
    it('WHEN a state is read for the first time THEN its value comes', () => {
      const refuse = (): never => {
        throw new EvalError('Refused by the content policy');
      };

      // Angular's test compiler makes functions out of texts too, so the policy starts after it.
      TestBed.configureTestingModule({ providers: provideTestApp() });
      TestBed.inject(ThemeService);
      vi.stubGlobal('Function', new Proxy(Function, { construct: refuse }));

      expect(TestBed.inject(LanguageService).preferred()).toBe('en');
    });
  });
});
