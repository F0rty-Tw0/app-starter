import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';

import { BrowserLogger } from '@app/monitoring';
import type { Note } from '@app/shared-common';
import { LanguageService } from '@app/translation';

import { provideTestApp } from '../../test/utils/provide-test-app.spec.util.ts';
import { NOTE_STUB } from '../test/stubs/note.stub.ts';

type AnswerBody = object | null;

type AnswerOptions = {
  readonly status?: number;
  readonly statusText?: string;
};

const LIST_ADDRESS = '/api/notes';
const OTHER_NOTE: Note = { ...NOTE_STUB, id: '5f3c5a5e-0d2f-4b52-8f0e-9a3f7a1f6b22', text: 'Call Anna' };
const LONG_TEXT = 'a'.repeat(200);
const REFUSED = { status: 400, statusText: 'Bad Request' };
const MISSING = { status: 404, statusText: 'Not Found' };
const DELETED = { status: 204, statusText: 'No Content' };
const BROKEN_LIST = { notes: 'none' };
const CREATED = { status: 201, statusText: 'Created' };

const ONE_NOTE = { notes: [NOTE_STUB] };

describe('FEATURE: notes page', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  // `whenStable` would wait for the open requests too.
  const settle = async (): Promise<void> => {
    await new Promise((resolve) => {
      setTimeout(resolve);
    });
    harness.detectChanges();
  };
  const findAll = (selector: string): HTMLElement[] => {
    const elements = harness.routeNativeElement?.querySelectorAll<HTMLElement>(selector) ?? [];

    return [...elements];
  };
  const readAll = (selector: string): (string | undefined)[] => findAll(selector).map(({ textContent }) => textContent.trim());
  const readRows = (): (string | undefined)[] => readAll('.note-list__text');
  const findButton = (name: string, position = 0): HTMLButtonElement => {
    const buttons = findAll('button').filter((button) => button.textContent.trim() === name);
    const button = buttons[position];

    if (button instanceof HTMLButtonElement) return button;

    throw new Error(`No button "${name}" at position ${position}`);
  };
  const findField = (): HTMLInputElement => {
    const [field] = findAll('input');

    if (field instanceof HTMLInputElement) return field;

    throw new Error('No field');
  };
  const press = async (name: string, position = 0): Promise<void> => {
    findButton(name, position).click();
    await settle();
  };
  /** A click in Safari on a Mac: the focus goes to the content around the page, in the app `main`, not to the button. */
  const pressInSafari = async (name: string): Promise<void> => {
    const content = harness.routeNativeElement?.parentElement;

    if (!content) throw new Error('No content around the page');

    content.tabIndex = -1;
    content.focus();
    await press(name);
  };
  const type = async (text: string): Promise<void> => {
    const field = findField();

    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  };
  const answer = async (address: string, body: AnswerBody, options: AnswerOptions = {}): Promise<void> => {
    http.expectOne(address).flush(body, options);
    await settle();
  };
  const openPage = async (): Promise<void> => {
    harness = await RouterTestingHarness.create('/en/notes');
    await settle();
  };
  const openWith = async (notes: Note[]): Promise<void> => {
    await openPage();
    await answer(LIST_ADDRESS, { notes });
  };
  const add = async (text: string): Promise<void> => {
    await type(text);
    await press('Add');
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: provideTestApp() });
    http = TestBed.inject(HttpTestingController);
    vi.spyOn(TestBed.inject(BrowserLogger), 'error').mockReturnValue();
  });

  describe('GIVEN a page that waits for the notes', () => {
    beforeEach(openPage);

    it('WHEN it opens THEN it says that it loads', () => {
      expect(readAll('[role="status"]')).toStrictEqual(['Loading notes']);
    });

    it('WHEN it opens THEN Add is off', () => {
      expect(findButton('Add').disabled).toBe(true);
    });

    it('WHEN the notes come THEN they show in the order of the server', async () => {
      await answer(LIST_ADDRESS, { notes: [OTHER_NOTE, NOTE_STUB] });

      expect([readRows(), readAll('[role="status"]')]).toStrictEqual([['Call Anna', 'Buy milk'], []]);
    });

    it('WHEN the list is empty THEN it says so', async () => {
      await answer(LIST_ADDRESS, { notes: [] });

      expect(readAll('.notes__none')).toStrictEqual(['No notes yet']);
    });

    it.each([
      { name: 'an error', body: null, options: REFUSED },
      { name: 'a list that breaks the contract', body: BROKEN_LIST, options: {} }
    ])('WHEN $name comes THEN an error shows and Add stays off', async ({ body, options }) => {
      await answer(LIST_ADDRESS, body, options);

      expect([readAll('[role="alert"]'), findButton('Add').disabled]).toStrictEqual([['Could not load your notes'], true]);
    });
  });

  describe('GIVEN a page that could not load the notes', () => {
    beforeEach(async () => {
      await openPage();
      await answer(LIST_ADDRESS, null, REFUSED);
    });

    it('WHEN "Try again" is pressed THEN it loads again and shows the notes', async () => {
      await press('Try again');
      const messages = [readAll('[role="status"]'), readAll('[role="alert"]')];

      await answer(LIST_ADDRESS, { notes: [NOTE_STUB] });

      expect([messages, readRows()]).toStrictEqual([[['Loading notes'], []], ['Buy milk']]);
    });

    it.each([
      { name: 'works', body: ONE_NOTE, options: {} },
      { name: 'fails too', body: null, options: REFUSED }
    ])('WHEN "Try again" $name THEN the list heading has the focus', async ({ body, options }) => {
      findButton('Try again').focus();
      await press('Try again');
      await answer(LIST_ADDRESS, body, options);

      expect(document.activeElement?.textContent).toBe('Your notes');
    });

    it('WHEN "Try again" is pressed twice at once THEN the notes are asked for once', () => {
      const button = findButton('Try again');

      button.click();
      button.click();

      expect(http.match(LIST_ADDRESS)).toHaveLength(1);
    });
  });

  describe('GIVEN a page that shows one note', () => {
    beforeEach(async () => openWith([NOTE_STUB]));

    it.each([
      { name: 'no text', text: '', message: 'Write something first' },
      { name: 'only spaces', text: '   ', message: 'Write something first' },
      { name: '201 characters', text: `${LONG_TEXT}a`, message: 'Use at most 200 characters' }
    ])('WHEN Add is pressed with $name THEN the field says why and nothing is sent', async ({ text, message }) => {
      await add(text);

      expect([readAll('[role="alert"]'), http.match(LIST_ADDRESS)]).toStrictEqual([[message], []]);
    });

    it('WHEN the text changes after a message THEN the message goes away', async () => {
      await add('');
      await type('B');

      expect(readAll('[role="alert"]')).toStrictEqual([]);
    });

    it('WHEN Add is pressed with 200 characters between spaces THEN the trimmed text is sent', async () => {
      await add(` ${LONG_TEXT} `);

      expect(http.expectOne(LIST_ADDRESS).request.body).toStrictEqual({ text: LONG_TEXT });
    });

    it('WHEN a note is being saved THEN Add is off and the text cannot change', async () => {
      await add('Call Anna');

      expect([findButton('Add').disabled, findField().readOnly]).toStrictEqual([true, true]);
    });

    it('WHEN Add is pressed twice at once THEN one note is sent', async () => {
      await type('Call Anna');
      const button = findButton('Add');

      button.click();
      button.click();
      await settle();

      expect(http.match(LIST_ADDRESS)).toHaveLength(1);
    });

    it('WHEN the note is saved THEN it goes on top and the empty field has the focus', async () => {
      await add('Call Anna');
      await answer(LIST_ADDRESS, OTHER_NOTE, CREATED);
      const field = findField();

      expect([readRows(), field.value, document.activeElement === field, findButton('Add').disabled]).toStrictEqual([
        ['Call Anna', 'Buy milk'],
        '',
        true,
        false
      ]);
    });

    it('WHEN the note is not saved THEN the text stays and an error shows', async () => {
      await add('Call Anna');
      await answer(LIST_ADDRESS, null, REFUSED);

      expect([readRows(), findField().value, readAll('[role="alert"]')]).toStrictEqual([
        ['Buy milk'],
        'Call Anna',
        ['Could not save the note']
      ]);
    });

    it('WHEN the note is not saved and nothing has the focus THEN the field gets it back', async () => {
      await type('Call Anna');
      findButton('Add').focus();
      await press('Add');
      await answer(LIST_ADDRESS, null, REFUSED);

      expect(document.activeElement).toBe(findField());
    });

    it.each([
      { name: 'is saved', body: OTHER_NOTE, options: CREATED },
      { name: 'is not saved', body: null, options: REFUSED }
    ])('WHEN the note $name after the visitor went on THEN the focus stays there', async ({ body, options }) => {
      await add('Call Anna');
      const nextButton = findButton('Delete');

      nextButton.focus();
      await answer(LIST_ADDRESS, body, options);

      expect(document.activeElement).toBe(nextButton);
    });

    it.each([
      { name: 'is saved', body: OTHER_NOTE, options: CREATED },
      { name: 'is not saved', body: null, options: REFUSED }
    ])('WHEN Add is pressed in Safari and the note $name THEN the field has the focus', async ({ body, options }) => {
      await type('Call Anna');
      await pressInSafari('Add');
      await answer(LIST_ADDRESS, body, options);

      expect(document.activeElement).toBe(findField());
    });

    it('WHEN Delete is pressed in Safari and the note is deleted THEN the list heading has the focus', async () => {
      await pressInSafari('Delete');
      await answer(`${LIST_ADDRESS}/${NOTE_STUB.id}`, null, DELETED);

      expect(document.activeElement?.textContent).toBe('Your notes');
    });

    it('WHEN the next add starts after an error THEN the error goes away', async () => {
      await add('Call Anna');
      await answer(LIST_ADDRESS, null, REFUSED);

      await press('Add');

      expect(readAll('[role="alert"]')).toStrictEqual([]);
    });

    it('WHEN the language changes THEN the messages change with it', async () => {
      await add('');
      findButton('Delete').click();
      http.expectOne(`${LIST_ADDRESS}/${NOTE_STUB.id}`).flush(null, REFUSED);

      await TestBed.inject(LanguageService).choose('da');
      await settle();

      expect(readAll('[role="alert"]')).toStrictEqual(['Skriv noget først', 'Noten kunne ikke slettes']);
    });
  });

  describe('GIVEN a page that shows two notes', () => {
    const firstAddress = `${LIST_ADDRESS}/${NOTE_STUB.id}`;
    const secondAddress = `${LIST_ADDRESS}/${OTHER_NOTE.id}`;

    beforeEach(async () => openWith([NOTE_STUB, OTHER_NOTE]));

    it('WHEN a note is being deleted THEN only its own button is off', async () => {
      await press('Delete');

      expect([findButton('Delete').disabled, findButton('Delete', 1).disabled]).toStrictEqual([true, false]);
    });

    it.each([
      { name: 'is deleted', options: DELETED },
      { name: 'is gone already', options: MISSING }
    ])('WHEN the note $name THEN its row goes and the list heading has the focus', async ({ options }) => {
      findButton('Delete').focus();
      await press('Delete');
      await answer(firstAddress, null, options);

      expect([readRows(), document.activeElement?.textContent, readAll('[role="alert"]')]).toStrictEqual([
        ['Call Anna'],
        'Your notes',
        []
      ]);
    });

    it('WHEN the note is deleted while the visitor writes the next one THEN the field keeps the focus', async () => {
      await press('Delete');
      findField().focus();
      await answer(firstAddress, null, DELETED);

      expect([readRows(), document.activeElement === findField()]).toStrictEqual([['Call Anna'], true]);
    });

    it('WHEN the delete fails THEN the row stays, its button is on again, an error shows and the list heading has the focus', async () => {
      findButton('Delete').focus();
      await press('Delete');
      await answer(firstAddress, null, REFUSED);

      expect([
        readRows(),
        findButton('Delete').disabled,
        readAll('[role="alert"]'),
        document.activeElement?.textContent
      ]).toStrictEqual([['Buy milk', 'Call Anna'], false, ['Could not delete the note'], 'Your notes']);
    });

    it('WHEN both are deleted fast and the second answer comes first THEN both rows go', async () => {
      findButton('Delete').click();
      findButton('Delete', 1).click();
      await answer(secondAddress, null);
      const rowsBetween = [readRows(), findButton('Delete').disabled];

      await answer(firstAddress, null);

      expect([rowsBetween, readRows()]).toStrictEqual([[['Buy milk'], true], []]);
    });
  });

  describe('GIVEN a page that was left after it had shown notes', () => {
    it('WHEN it opens again THEN it starts with loading', async () => {
      await openWith([NOTE_STUB]);
      await harness.navigateByUrl('/en');

      await harness.navigateByUrl('/en/notes');
      await settle();

      expect([readAll('[role="status"]'), readRows()]).toStrictEqual([['Loading notes'], []]);
    });
  });
});
