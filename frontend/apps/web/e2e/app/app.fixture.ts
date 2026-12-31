import type { PlaywrightTestArgs } from '@playwright/test';
import { test as base } from '@playwright/test';

import { AppPage } from './app.po.ts';
import { BrowserErrors } from './browser-errors.helper.ts';
import { WebFiles } from './web-files.helper.ts';

type AppFixtures = {
  readonly appPage: AppPage;
  readonly browserErrors: BrowserErrors;
  readonly webFiles: WebFiles;
};

type UseBrowserErrors = (browserErrors: BrowserErrors) => Promise<void>;

type BrowserErrorsFixture = (args: PlaywrightTestArgs, use: UseBrowserErrors) => Promise<void>;

type FixtureOptions = {
  readonly auto: boolean;
};

const provideBrowserErrors: BrowserErrorsFixture = async ({ page }, use) => {
  const browserErrors = new BrowserErrors(page);

  await use(browserErrors);
  browserErrors.expectNone();
};

/** `auto`: it also watches the tests that do not name it. */
const browserErrors: [BrowserErrorsFixture, FixtureOptions] = [provideBrowserErrors, { auto: true }];

/** Every test that uses this fails on an error in the browser console. */
export const test = base.extend<AppFixtures>({
  appPage: async ({ page }, use): Promise<void> => {
    await use(new AppPage(page));
  },
  browserErrors,
  webFiles: async ({ request }, use): Promise<void> => {
    await use(new WebFiles(request));
  }
});
