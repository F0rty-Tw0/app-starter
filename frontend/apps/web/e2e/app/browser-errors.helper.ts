import type { ConsoleMessage, Page } from '@playwright/test';
import { expect } from '@playwright/test';

/** Everything that the page wrote to the console as an error. A blocked file or style lands there too. */
export class BrowserErrors {
  private readonly texts: string[] = [];

  public constructor(page: Page) {
    page.on('console', (message) => {
      this.collect(message);
    });
    page.on('pageerror', (error) => {
      this.texts.push(String(error));
    });
  }

  public expectNone(): void {
    expect(this.texts, 'errors in the browser').toEqual([]);
  }

  /** Allows one error, once: a second one, also with the same text, still fails the test. */
  public async expectOne(text: string): Promise<void> {
    await expect.poll((): string[] => this.texts).toEqual([expect.stringContaining(text)]);
    this.texts.length = 0;
  }

  private collect(message: ConsoleMessage): void {
    const type = message.type();

    if (type === 'error') this.texts.push(message.text());
  }
}
