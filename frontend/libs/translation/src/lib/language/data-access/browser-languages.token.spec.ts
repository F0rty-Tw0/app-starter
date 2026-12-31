import { TestBed } from '@angular/core/testing';

import { BROWSER_LANGUAGES } from './browser-languages.token.ts';

describe('FEATURE: browser languages', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('GIVEN a browser with a list of languages', () => {
    it('WHEN the list is read THEN it is that of the browser', () => {
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr', 'da-DK']);

      const languages = TestBed.inject(BROWSER_LANGUAGES);

      expect(languages).toStrictEqual(['fr', 'da-DK']);
    });
  });
});
