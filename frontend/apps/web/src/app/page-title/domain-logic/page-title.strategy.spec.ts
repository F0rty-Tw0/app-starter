import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';

import { APP_NAME } from '@app/shared-common';
import { LanguageService } from '@app/translation';

import { provideTestApp } from '../../test/utils/provide-test-app.spec.util.ts';

describe('FEATURE: page title', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: provideTestApp() });
  });

  describe('GIVEN a started app', () => {
    it.each([
      { address: '/en', title: APP_NAME },
      { address: '/en/unknown', title: `Page not found · ${APP_NAME}` },
      { address: '/da/unknown', title: `Siden findes ikke · ${APP_NAME}` }
    ])('WHEN $address opens THEN the title is "$title"', async ({ address, title }) => {
      await RouterTestingHarness.create(address);
      TestBed.tick();

      expect(document.title).toBe(title);
    });
  });

  describe('GIVEN an open page whose address names no language', () => {
    it('WHEN the language changes THEN the title changes too', async () => {
      await RouterTestingHarness.create('/unknown');

      await TestBed.inject(LanguageService).choose('da');
      TestBed.tick();

      expect(document.title).toBe(`Siden findes ikke · ${APP_NAME}`);
    });
  });
});
