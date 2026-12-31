import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';

import { TEXT_LOADERS_STUB } from '../../test/stubs/texts.stub.ts';
import { redirectToLanguage } from './language.redirect.ts';
import { provideTranslation } from './translation.provider.ts';

@Component({ selector: 'app-page', template: '' })
class PageComponent {}

describe('FEATURE: redirect to language', () => {
  describe('GIVEN a visitor who chose Danish earlier', () => {
    beforeEach(() => {
      const storagePlugin = withNgxsStoragePlugin({ keys: [] });
      const router = provideRouter([
        { path: '', pathMatch: 'full', redirectTo: redirectToLanguage },
        { path: ':lang', component: PageComponent }
      ]);

      localStorage.setItem('language.choice', '"da"');
      TestBed.configureTestingModule({ providers: [provideStore([], storagePlugin), provideTranslation(TEXT_LOADERS_STUB), router] });
    });

    it.each([
      { address: '/', expected: '/da' },
      { address: '/?from=mail#top', expected: '/da?from=mail#top' }
    ])('WHEN $address opens THEN the address becomes $expected', async ({ address, expected }) => {
      const router = TestBed.inject(Router);

      await router.navigateByUrl(address);

      expect(router.url).toBe(expected);
    });
  });
});
