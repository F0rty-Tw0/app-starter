import { AxeBuilder } from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

type ColorScheme = 'dark' | 'light';

/** The frame around every page, and the two pages that every app keeps. */
export class AppPage {
  public readonly document: Locator;
  public readonly heading: Locator;
  public readonly languageButton: Locator;
  public readonly notFoundHomeLink: Locator;
  public readonly themeButton: Locator;

  private readonly page: Page;

  public constructor(page: Page) {
    this.page = page;
    this.document = page.locator('html');
    this.heading = page.getByRole('heading', { level: 1 });
    this.languageButton = page.getByRole('button', { name: /^(Language|Sprog): / });
    this.notFoundHomeLink = page.getByRole('link', { name: 'Go to the start page' });
    this.themeButton = page.getByRole('button', { name: /^(Theme|Tema): / });
  }

  public async open(path: string): Promise<void> {
    await this.page.goto(path);
  }

  public async reload(): Promise<void> {
    await this.page.reload();
  }

  public async goHome(): Promise<void> {
    await this.notFoundHomeLink.click();
  }

  public async chooseLanguage(name: string): Promise<void> {
    await this.languageButton.click();
    await this.page.getByRole('menuitemradio', { name }).click();
  }

  public async chooseTheme(name: string): Promise<void> {
    await this.themeButton.click();
    await this.page.getByRole('menuitemradio', { name }).click();
  }

  public async preferColorScheme(colorScheme: ColorScheme): Promise<void> {
    await this.page.emulateMedia({ colorScheme });
  }

  public async useNarrowScreen(): Promise<void> {
    await this.page.setViewportSize({ height: 640, width: 320 });
  }

  /** Throws outside of any code that could catch it. */
  public async throwError(text: string): Promise<void> {
    await this.page.evaluate((message) => {
      setTimeout(() => {
        throw new Error(message);
      });
    }, text);
  }

  public async expectPage(path: string, heading: string): Promise<void> {
    await expect(this.page).toHaveURL(path);
    await expect(this.heading).toHaveText(heading);
  }

  public async expectTitle(title: string): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }

  public async expectLanguage(code: string): Promise<void> {
    await expect(this.document).toHaveAttribute('lang', code);
  }

  public async expectTheme(colorScheme: ColorScheme): Promise<void> {
    await expect(this.document).toHaveCSS('color-scheme', colorScheme);
  }

  /** Opens the page and checks that nothing is wider than the screen. */
  public async expectToFit(path: string): Promise<void> {
    await this.page.goto(path);
    await expect(this.heading).toBeVisible();
    const hiddenWidth = await this.document.evaluate((element) => element.scrollWidth - element.clientWidth);

    expect(hiddenWidth).toBe(0);
  }

  public async expectNoAccessibilityProblems(): Promise<void> {
    await expect(this.heading).toBeVisible();
    const { violations } = await new AxeBuilder({ page: this.page }).analyze();

    expect(violations).toEqual([]);
  }
}
