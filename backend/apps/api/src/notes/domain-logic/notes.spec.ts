import type { DatabaseSync } from 'node:sqlite';

import { openDatabase } from '@app/server-kit';

import { SCHEMA_STEPS } from '../../shared/data-access/schema-steps.ts';
import { addNote, listNotes, removeNote } from './notes.ts';

const UNKNOWN_ID = '0b0f5a52-6f0e-4d5e-9d57-0d3c1c6f3a11';

describe('FEATURE: notes', () => {
  let database: DatabaseSync;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: 1000 });
    database = openDatabase({ path: ':memory:', steps: SCHEMA_STEPS });
  });

  afterEach(() => {
    vi.useRealTimers();
    database.close();
  });

  const readTexts = (): string[] => {
    const { notes } = listNotes(database);

    return notes.map((note) => note.text);
  };

  describe('GIVEN no notes', () => {
    it('WHEN one is added THEN it is stored with its id and the time in UTC', () => {
      const note = addNote(database, { text: 'Buy milk' });

      expect(note).toMatchObject({ text: 'Buy milk', createdAt: '1970-01-01T00:00:01.000Z' });
      expect(listNotes(database)).toStrictEqual({ notes: [note] });
    });

    it('WHEN an unknown one is removed THEN it tells that there was none', () => {
      const isRemoved = removeNote(database, UNKNOWN_ID);

      expect(isRemoved).toBe(false);
    });
  });

  describe('GIVEN three notes added in the same millisecond', () => {
    beforeEach(() => {
      for (const text of ['first', 'second', 'third']) addNote(database, { text });
    });

    it('WHEN they are listed THEN the newest is first', () => {
      const texts = readTexts();

      expect(texts).toStrictEqual(['third', 'second', 'first']);
    });

    it('WHEN the newest is removed and another is added THEN that one is first', () => {
      const [newest] = listNotes(database).notes;
      const isRemoved = removeNote(database, String(newest?.id));

      addNote(database, { text: 'fourth' });

      expect(isRemoved).toBe(true);
      expect(readTexts()).toStrictEqual(['fourth', 'second', 'first']);
    });
  });

  describe('GIVEN a clock that went back', () => {
    it('WHEN the notes are listed THEN the order of insertion counts, not the time', () => {
      addNote(database, { text: 'first' });
      vi.setSystemTime(0);
      addNote(database, { text: 'second' });

      const texts = readTexts();

      expect(texts).toStrictEqual(['second', 'first']);
    });
  });
});
