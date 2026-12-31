import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { TRANSLOCO_LOADER } from '@jsverse/transloco';
import type { TranslocoLoader } from '@jsverse/transloco';
import { NEVER, defer, of, throwError } from 'rxjs';
import type { Observable } from 'rxjs';

import { provideTestApp } from '../../test/utils/provide-test-app.spec.util.ts';
import { PageLoadService } from './page-load.service.ts';

const TEXTS$ = of({});
const BLOCKED$ = throwError(() => new Error('Blocked'));

describe('FEATURE: page load', () => {
  let pageLoad: PageLoadService;
  let router: Router;
  let texts$: Observable<object>;

  const textsLoader: TranslocoLoader = { getTranslation: () => defer(() => texts$) };
  const open = async (address: string): Promise<void> => {
    await router.navigateByUrl(address);
  };
  const failToOpen = async (address: string): Promise<void> => {
    texts$ = BLOCKED$;
    await expect(open(address)).rejects.toThrow('did not load');
  };

  beforeEach(() => {
    localStorage.clear();
    texts$ = TEXTS$;
    TestBed.configureTestingModule({ providers: provideTestApp() });
    TestBed.overrideProvider(TRANSLOCO_LOADER, { useValue: textsLoader });
    router = TestBed.inject(Router);
    pageLoad = TestBed.inject(PageLoadService);
  });

  describe('GIVEN an app that opens its first page', () => {
    it('WHEN the page shows THEN nothing failed', async () => {
      await open('/en');

      expect(pageLoad.failedLanguage()).toBeNull();
    });

    it.each([
      { address: '/da', expected: 'da' },
      { address: '/unknown', expected: 'en' }
    ])('WHEN the texts for $address do not load THEN "$expected" failed', async ({ address, expected }) => {
      await failToOpen(address);

      expect(pageLoad.failedLanguage()).toBe(expected);
    });

    it('WHEN the page fails THEN its address stays, so that a reload asks for it again', async () => {
      await failToOpen('/da/unknown');

      expect(TestBed.inject(Location).path()).toBe('/da/unknown');
    });

    it('WHEN a language is chosen after the page failed THEN the failure stays, because there is no page yet', async () => {
      await failToOpen('/en');
      texts$ = TEXTS$;

      await pageLoad.chooseLanguage('da');

      expect(pageLoad.failedLanguage()).toBe('en');
    });
  });

  describe('GIVEN a page that failed after another one', () => {
    beforeEach(async () => {
      await open('/en');
      await failToOpen('/da');
    });

    it('WHEN it fails THEN the address is that of the page that still shows', () => {
      expect(TestBed.inject(Location).path()).toBe('/en');
    });

    it('WHEN the next page is still on its way THEN the failure stays', () => {
      texts$ = NEVER;

      void open('/da');

      expect(pageLoad.failedLanguage()).toBe('da');
    });

    it('WHEN the next page shows THEN the failure is over', async () => {
      texts$ = TEXTS$;

      await open('/da');

      expect(pageLoad.failedLanguage()).toBeNull();
    });
  });

  describe('GIVEN a page without a language in its address', () => {
    beforeEach(async () => {
      await open('/unknown');
      texts$ = BLOCKED$;
      await Promise.allSettled([pageLoad.chooseLanguage('da')]);
    });

    it('WHEN the texts of the chosen language do not load THEN that language failed', () => {
      expect(pageLoad.failedLanguage()).toBe('da');
    });

    it('WHEN the language is chosen again and loads THEN the failure is over', async () => {
      texts$ = TEXTS$;

      await pageLoad.chooseLanguage('da');

      expect(pageLoad.failedLanguage()).toBeNull();
    });
  });
});
