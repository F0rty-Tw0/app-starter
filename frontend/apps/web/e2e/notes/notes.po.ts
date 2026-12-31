import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';

import type { NotesTexts } from './common/notes.type.ts';

export class NotesPage {
  public readonly addButton: Locator;
  public readonly field: Locator;
  public readonly list: Locator;

  private readonly page: Page;
  private readonly texts: NotesTexts;

  public constructor(page: Page, texts: NotesTexts) {
    this.page = page;
    this.texts = texts;
    this.addButton = page.getByRole('button', { exact: true, name: texts.add });
    this.field = page.getByLabel(texts.field);
    this.list = page.getByRole('region', { name: texts.list });
  }

  public async open(): Promise<void> {
    await this.page.goto(this.texts.path);
  }

  public async reload(): Promise<void> {
    await this.page.reload();
  }

  public async add(text: string): Promise<void> {
    await this.field.fill(text);
    await this.addButton.click();
  }

  public async delete(text: string): Promise<void> {
    await this.list.getByRole('button', { exact: true, name: `${this.texts.delete} ${text}` }).click();
  }

  public async expectNote(text: string): Promise<void> {
    await expect(this.list.getByRole('listitem').filter({ hasText: text })).toHaveCount(1);
    await expect(this.field).toHaveValue('');
  }

  /** The heading of the list gets the focus after the answer of the server, so the row did not just hide early. */
  public async expectDeleted(text: string): Promise<void> {
    await expect(this.list.getByRole('heading')).toBeFocused();
    await expect(this.list.getByText(text)).toHaveCount(0);
  }
}
