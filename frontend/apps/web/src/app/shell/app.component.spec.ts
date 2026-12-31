import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { Router } from '@angular/router';
import type { Routes } from '@angular/router';

import { APP_NAME } from '@app/shared-common';
import { TRANSLOCO_LOADER } from '@jsverse/transloco';
import type { TranslocoLoader } from '@jsverse/transloco';
import { of, throwError } from 'rxjs';

import { PageLoadService } from '../page-load/domain-logic/page-load.service.ts';
import { provideTestApp } from '../test/utils/provide-test-app.spec.util.ts';
import { AppComponent } from './app.component.ts';

const BLOCKED$ = throwError(() => new Error('Blocked'));
const TEXTS$ = of({});

const englishLoader: TranslocoLoader = { getTranslation: (language) => (language === 'en' ? TEXTS$ : BLOCKED$) };

describe('FEATURE: frame of the app', () => {
  let fixture: ComponentFixture<AppComponent>;

  const findElement = (selector: string): HTMLElement => {
    const element = document.querySelector<HTMLElement>(selector);

    if (element) return element;

    throw new Error(`No element "${selector}"`);
  };
  const openMissingPage = async (): Promise<void> => {
    const router = TestBed.inject(Router);
    const loadChildren = async (): Promise<Routes> => Promise.reject(new Error('Blocked'));

    router.resetConfig([{ path: 'da/missing', loadChildren }]);
    await expect(router.navigateByUrl('/da/missing')).rejects.toThrow('Blocked');
  };

  const chooseInMenu = async (selector: string, option: string): Promise<void> => {
    const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness.with({ ancestor: selector }));

    await menu.open();
    await menu.clickItem({ text: option });
  };
  /** The frame leaves the rejection to the global error handler. In a test it would end the run. */
  const absorbChoiceFailure = (): void => {
    const pageLoad = TestBed.inject(PageLoadService);
    const chooseLanguage = pageLoad.chooseLanguage.bind(pageLoad);

    vi.spyOn(pageLoad, 'chooseLanguage').mockImplementation(async (language) => {
      await Promise.allSettled([chooseLanguage(language)]);
    });
  };

  describe('GIVEN an open English page', () => {
    beforeEach(async () => {
      localStorage.clear();
      TestBed.configureTestingModule({ providers: provideTestApp() });
      await TestBed.inject(Router).navigateByUrl('/en/unknown');
      fixture = TestBed.createComponent(AppComponent);
      await fixture.whenStable();
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('WHEN it shows THEN the name of the app links home', () => {
      const link = findElement('.app__home');

      expect([link.textContent, link.getAttribute('href')]).toStrictEqual([APP_NAME, '/en']);
    });

    it('WHEN the skip link is pressed THEN the content has the focus and the address stays', () => {
      const link = findElement('.app__skip-link');

      link.click();

      expect([link.textContent, document.activeElement?.id, TestBed.inject(Router).url]).toStrictEqual([
        'Skip to the content',
        'main',
        '/en/unknown'
      ]);
    });

    it('WHEN it shows THEN the focus is where the browser put it', () => {
      expect(document.activeElement).toBe(document.body);
    });

    it('WHEN another page is opened by its link THEN the content has the focus', async () => {
      const link = findElement('.app__home');

      link.focus();
      link.click();
      await fixture.whenStable();

      expect([TestBed.inject(Router).url, document.activeElement?.id]).toStrictEqual(['/en', 'main']);
    });

    it('WHEN it shows THEN there is no error', () => {
      expect(document.querySelector('[role="alert"]')).toBeNull();
    });

    it('WHEN the file of the next page does not load THEN an error shows in the language of its address', async () => {
      await openMissingPage();
      await fixture.whenStable();

      expect([findElement('[role="alert"]').textContent, findElement('.app__load-failure').lang]).toStrictEqual([
        'Siden kunne ikke hentes',
        'da'
      ]);
    });

    it('WHEN the button of that error is pressed THEN the page is loaded again', async () => {
      const reload = vi.fn();

      await openMissingPage();
      await fixture.whenStable();
      vi.stubGlobal('location', { reload });
      findElement('.app__load-failure button').click();

      expect(reload).toHaveBeenCalledOnce();
    });

    it('WHEN Danish is chosen THEN the page stays and shows in Danish', async () => {
      await chooseInMenu('app-language-menu', 'Dansk');
      await fixture.whenStable();

      expect([
        TestBed.inject(Router).url,
        findElement('h1').textContent,
        findElement('.app__home').getAttribute('href')
      ]).toStrictEqual(['/da/unknown', 'Siden findes ikke', '/da']);
    });

    it('WHEN the dark theme is chosen THEN the page is dark', async () => {
      await chooseInMenu('app-theme-menu', 'Dark');
      await fixture.whenStable();

      expect(document.documentElement.style.colorScheme).toBe('dark');
    });
  });

  describe('GIVEN an open page without a language in its address', () => {
    beforeEach(async () => {
      localStorage.clear();
      TestBed.configureTestingModule({ providers: provideTestApp() });
      TestBed.overrideProvider(TRANSLOCO_LOADER, { useValue: englishLoader });
      await TestBed.inject(Router).navigateByUrl('/unknown');
      absorbChoiceFailure();
      fixture = TestBed.createComponent(AppComponent);
      await fixture.whenStable();
    });

    it('WHEN Danish is chosen and its texts do not load THEN an error shows in Danish', async () => {
      await chooseInMenu('app-language-menu', 'Dansk');
      await fixture.whenStable();

      expect(findElement('[role="alert"]').textContent).toBe('Siden kunne ikke hentes');
    });
  });

  describe('GIVEN a first page that did not load', () => {
    it('WHEN the frame shows THEN it has the error', async () => {
      TestBed.configureTestingModule({ providers: provideTestApp() });
      await openMissingPage();

      await TestBed.createComponent(AppComponent).whenStable();

      expect(findElement('[role="alert"]').textContent).toBe('Siden kunne ikke hentes');
    });
  });
});
