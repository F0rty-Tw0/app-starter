import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { APP_NAME } from '@app/shared-common';

import { provideTestApp } from '../../test/utils/provide-test-app.spec.util.ts';

describe('FEATURE: home page', () => {
  describe('GIVEN the open start page', () => {
    let harness: RouterTestingHarness;

    beforeEach(async () => {
      localStorage.clear();
      TestBed.configureTestingModule({ providers: provideTestApp() });
      harness = await RouterTestingHarness.create('/en');
      await harness.fixture.whenStable();
    });

    it('WHEN it shows THEN it names the app and says what it is', () => {
      const elements = harness.routeNativeElement?.querySelectorAll('h1, p') ?? [];
      const texts = Array.from(elements, ({ textContent }) => textContent);

      expect(texts).toStrictEqual([APP_NAME, 'A small app to build on.']);
    });

    it('WHEN the link is followed THEN the notes open', async () => {
      harness.routeNativeElement?.querySelector('a')?.click();

      await expect.poll(() => TestBed.inject(Router).url).toBe('/en/notes');
    });
  });
});
