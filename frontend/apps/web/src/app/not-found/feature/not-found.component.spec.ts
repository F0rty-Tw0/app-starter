import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';

import { provideTestApp } from '../../test/utils/provide-test-app.spec.util.ts';

describe('FEATURE: page not found', () => {
  describe('GIVEN a visitor who chose Danish earlier', () => {
    beforeEach(() => {
      localStorage.setItem('language.choice', '"da"');
      TestBed.configureTestingModule({ providers: provideTestApp() });
    });

    it.each([
      { address: '/en/unknown/page', page: ['Page not found', 'Go to the start page', '/en'] },
      { address: '/da/unknown', page: ['Siden findes ikke', 'Gå til forsiden', '/da'] },
      { address: '/unknown', page: ['Siden findes ikke', 'Gå til forsiden', '/da'] }
    ])('WHEN $address opens THEN the page and its link home are $page', async ({ address, page }) => {
      await RouterTestingHarness.create(address);
      const readText = (selector: string): string | undefined => document.querySelector(selector)?.textContent;
      const home = document.querySelector('a')?.getAttribute('href');

      expect([readText('h1'), readText('a'), home]).toStrictEqual(page);
    });
  });
});
