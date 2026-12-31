import { randomUUID } from 'node:crypto';

import { APP_NAME } from '@app/shared-common';

import { test } from './app/app.fixture.ts';
import { expectOneBrowserLine } from './app/utils/expect-one-browser-line.util.ts';

const MISSING_PAGE = 'no-such-page';

const NOT_FOUND = 'Page not found';

test.describe('FEATURE: app', () => {
  test.describe('JOURNEY: a visitor with a Danish browser', () => {
    // English is also the fallback, so only another language shows that the browser is asked.
    test.use({ locale: 'da-DK' });

    test('GIVEN a first visit, the start page shows in the language of the browser', async ({ appPage }): Promise<void> => {
      await test.step('WHEN the app is opened', async (): Promise<void> => appPage.open('/'));

      await test.step('THEN the Danish start page shows', async (): Promise<void> => appPage.expectPage('/da', APP_NAME));

      await test.step('AND the page is Danish', async (): Promise<void> => appPage.expectLanguage('da'));

      await test.step('AND the title is the name of the app', async (): Promise<void> => appPage.expectTitle(APP_NAME));
    });
  });

  test('GIVEN an address without a page, "page not found" leads to the start page', async ({ appPage }): Promise<void> => {
    await test.step('WHEN the address is opened', async (): Promise<void> => appPage.open(`/en/${MISSING_PAGE}`));

    await test.step('THEN "page not found" shows', async (): Promise<void> => appPage.expectPage(`/en/${MISSING_PAGE}`, NOT_FOUND));

    await test.step('AND the title says so', async (): Promise<void> => appPage.expectTitle(`${NOT_FOUND} · ${APP_NAME}`));

    await test.step('WHEN the link is pressed', async (): Promise<void> => appPage.goHome());

    await test.step('THEN the start page shows', async (): Promise<void> => appPage.expectPage('/en', APP_NAME));
  });

  test('GIVEN the English start page, a chosen language is kept', async ({ appPage }): Promise<void> => {
    await test.step('WHEN the start page is opened', async (): Promise<void> => appPage.open('/en'));

    await test.step('AND Danish is chosen', async (): Promise<void> => appPage.chooseLanguage('Dansk'));

    await test.step('THEN the address is Danish', async (): Promise<void> => appPage.expectPage('/da', APP_NAME));

    await test.step('WHEN the page is loaded again', async (): Promise<void> => appPage.reload());

    await test.step('THEN the page is Danish', async (): Promise<void> => appPage.expectLanguage('da'));

    await test.step('WHEN the app is opened without a language', async (): Promise<void> => appPage.open('/'));

    await test.step('THEN the Danish start page shows', async (): Promise<void> => appPage.expectPage('/da', APP_NAME));
  });

  test('GIVEN the theme of the system, a chosen theme is kept', async ({ appPage }): Promise<void> => {
    await test.step('WHEN the start page is opened', async (): Promise<void> => appPage.open('/en'));

    await test.step('AND the dark theme is chosen', async (): Promise<void> => appPage.chooseTheme('Dark'));

    await test.step('THEN the page is dark', async (): Promise<void> => appPage.expectTheme('dark'));

    await test.step('WHEN the page is loaded again', async (): Promise<void> => appPage.reload());

    await test.step('THEN the page is still dark', async (): Promise<void> => appPage.expectTheme('dark'));
  });

  test('GIVEN a screen of 320 px, no page scrolls sideways', async ({ appPage }): Promise<void> => {
    await test.step('WHEN the screen is narrow', async (): Promise<void> => appPage.useNarrowScreen());

    await test.step('THEN the start page fits', async (): Promise<void> => appPage.expectToFit('/en'));

    await test.step('AND the Danish start page fits', async (): Promise<void> => appPage.expectToFit('/da'));

    await test.step('AND "page not found" fits', async (): Promise<void> => appPage.expectToFit(`/en/${MISSING_PAGE}`));

    await test.step('AND the Danish "page not found" fits', async (): Promise<void> => appPage.expectToFit(`/da/${MISSING_PAGE}`));
  });

  test('GIVEN a light system, the pages have no accessibility problems', async ({ appPage }): Promise<void> => {
    await test.step('WHEN the system is light', async (): Promise<void> => appPage.preferColorScheme('light'));

    await test.step('AND the start page is opened', async (): Promise<void> => appPage.open('/en'));

    await test.step('THEN axe finds nothing', async (): Promise<void> => appPage.expectNoAccessibilityProblems());

    await test.step('WHEN an address without a page is opened', async (): Promise<void> => appPage.open(`/en/${MISSING_PAGE}`));

    await test.step('THEN axe finds nothing there', async (): Promise<void> => appPage.expectNoAccessibilityProblems());
  });

  test('GIVEN a dark system, the pages have no accessibility problems', async ({ appPage }): Promise<void> => {
    await test.step('WHEN the system is dark', async (): Promise<void> => appPage.preferColorScheme('dark'));

    await test.step('AND the start page is opened', async (): Promise<void> => appPage.open('/en'));

    await test.step('THEN axe finds nothing', async (): Promise<void> => appPage.expectNoAccessibilityProblems());

    await test.step('WHEN an address without a page is opened', async (): Promise<void> => appPage.open(`/en/${MISSING_PAGE}`));

    await test.step('THEN axe finds nothing there', async (): Promise<void> => appPage.expectNoAccessibilityProblems());
  });

  test('GIVEN the files of the web build, a browser keeps them and gets them compressed', async ({ webFiles }): Promise<void> => {
    await test.step('THEN each file with a hash may be kept for a year', async (): Promise<void> =>
      webFiles.expectBuiltFilesToBeKept());

    await test.step('AND the page itself is checked each time', async (): Promise<void> => webFiles.expectPageToBeCheckedEachTime());

    await test.step('AND each long script and style is compressed', async (): Promise<void> =>
      webFiles.expectLongTextsToBeCompressed());
  });

  test('GIVEN an error that no code handles, the server log gets one line', async ({ appPage, browserErrors }): Promise<void> => {
    const text = `Thrown by a whole-app test: ${randomUUID()}`;

    await test.step('WHEN the start page is opened', async (): Promise<void> => appPage.open('/en'));

    await test.step('AND the page has started', async (): Promise<void> => appPage.expectPage('/en', APP_NAME));

    await test.step('AND the page throws an error', async (): Promise<void> => appPage.throwError(text));

    await test.step('THEN the console shows it once', async (): Promise<void> => browserErrors.expectOne(text));

    await test.step('AND the server log has one line from the browser', async (): Promise<void> => expectOneBrowserLine(text));
  });
});
