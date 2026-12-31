import { test } from './notes/notes.fixture.ts';

test.describe('FEATURE: notes', () => {
  test('GIVEN the notes page, a note is kept until it is deleted', async ({ notesPage }): Promise<void> => {
    const text = 'Buy milk';

    await test.step('WHEN the notes page is opened', async (): Promise<void> => notesPage.open());

    await test.step('AND a note is added', async (): Promise<void> => notesPage.add(text));

    await test.step('THEN the note is in the list', async (): Promise<void> => notesPage.expectNote(text));

    await test.step('WHEN the page is loaded again', async (): Promise<void> => notesPage.reload());

    await test.step('THEN the note is still in the list', async (): Promise<void> => notesPage.expectNote(text));

    await test.step('WHEN the note is deleted', async (): Promise<void> => notesPage.delete(text));

    await test.step('THEN the note is gone', async (): Promise<void> => notesPage.expectDeleted(text));
  });

  test('GIVEN the Danish notes page, a note is kept until it is deleted', async ({ danishNotesPage }): Promise<void> => {
    const text = 'Køb mælk';

    await test.step('WHEN the notes page is opened', async (): Promise<void> => danishNotesPage.open());

    await test.step('AND a note is added', async (): Promise<void> => danishNotesPage.add(text));

    await test.step('THEN the note is in the list', async (): Promise<void> => danishNotesPage.expectNote(text));

    await test.step('WHEN the page is loaded again', async (): Promise<void> => danishNotesPage.reload());

    await test.step('THEN the note is still in the list', async (): Promise<void> => danishNotesPage.expectNote(text));

    await test.step('WHEN the note is deleted', async (): Promise<void> => danishNotesPage.delete(text));

    await test.step('THEN the note is gone', async (): Promise<void> => danishNotesPage.expectDeleted(text));
  });
});
