import { test as base } from '../app/app.fixture.ts';
import { DANISH_TEXTS, ENGLISH_TEXTS } from './common/notes.const.ts';
import { NotesPage } from './notes.po.ts';

type NotesFixtures = {
  readonly danishNotesPage: NotesPage;
  readonly notesPage: NotesPage;
};

export const test = base.extend<NotesFixtures>({
  danishNotesPage: async ({ page }, use): Promise<void> => {
    await use(new NotesPage(page, DANISH_TEXTS));
  },
  notesPage: async ({ page }, use): Promise<void> => {
    await use(new NotesPage(page, ENGLISH_TEXTS));
  }
});
