import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { Router } from '@angular/router';

import { APP_NAME } from '@app/shared-common';

import { provideTestApp } from '../test/utils/provide-test-app.spec.util.ts';
import { AppComponent } from './app.component.ts';

describe('FEATURE: frame of the app', () => {
  describe('GIVEN an open English page', () => {
    let fixture: ComponentFixture<AppComponent>;

    const findElement = (selector: string): HTMLElement => {
      const element = document.querySelector<HTMLElement>(selector);

      if (element) return element;

      throw new Error(`No element "${selector}"`);
    };
    const chooseInMenu = async (selector: string, option: string): Promise<void> => {
      const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness.with({ ancestor: selector }));

      await menu.open();
      await menu.clickItem({ text: option });
    };

    beforeEach(async () => {
      localStorage.clear();
      TestBed.configureTestingModule({ providers: provideTestApp() });
      await TestBed.inject(Router).navigateByUrl('/en/unknown');
      fixture = TestBed.createComponent(AppComponent);
      await fixture.whenStable();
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
});
