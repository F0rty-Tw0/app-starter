import { newNoteSchema, noteListSchema, noteParamsSchema, noteSchema } from './note.schema.ts';
import { NOTE_STUB } from './test/stubs/note.stub.ts';

const LONGEST_TEXT = 'a'.repeat(200);

describe('FEATURE: note schemas', () => {
  describe('GIVEN a new note that fits the contract', () => {
    it.each([
      { name: 'one character', text: 'a', expected: 'a' },
      { name: '200 characters', text: LONGEST_TEXT, expected: LONGEST_TEXT },
      { name: '200 characters between spaces', text: ` ${LONGEST_TEXT} `, expected: LONGEST_TEXT },
      { name: 'words between line breaks', text: '\n buy milk \n', expected: 'buy milk' }
    ])('WHEN a text of $name is parsed THEN the trimmed text comes back', ({ text, expected }) => {
      const parsed = newNoteSchema.parse({ text });

      expect(parsed).toStrictEqual({ text: expected });
    });
  });

  describe('GIVEN a new note that breaks the contract', () => {
    it.each([
      { name: 'no characters', text: '' },
      { name: 'only spaces', text: '   ' },
      { name: '201 characters', text: `${LONGEST_TEXT}a` },
      { name: '201 characters between spaces', text: ` ${LONGEST_TEXT}a ` },
      { name: 'no text at all', text: undefined }
    ])('WHEN a text of $name is parsed THEN it is refused', ({ text }) => {
      const result = newNoteSchema.safeParse({ text });

      expect(result.success).toBe(false);
    });
  });

  describe('GIVEN a stored note', () => {
    it('WHEN it fits the contract THEN it comes back unchanged', () => {
      const parsed = noteSchema.parse(NOTE_STUB);

      expect(parsed).toStrictEqual(NOTE_STUB);
    });

    it.each([
      { name: 'an id that is no UUID', key: 'id', value: '7' },
      { name: 'an empty text', key: 'text', value: '' },
      { name: 'a text of 201 characters', key: 'text', value: `${LONGEST_TEXT}a` },
      { name: 'a time in another zone', key: 'createdAt', value: '2027-01-01T10:00:00+01:00' },
      { name: 'a time without a zone', key: 'createdAt', value: '2027-01-01T10:00:00' }
    ])('WHEN it has $name THEN it is refused', ({ key, value }) => {
      const result = noteSchema.safeParse({ ...NOTE_STUB, [key]: value });

      expect(result.success).toBe(false);
    });
  });

  describe('GIVEN a list of notes', () => {
    it.each([
      { name: 'no notes', notes: [] },
      { name: 'one note', notes: [NOTE_STUB] },
      { name: 'two notes', notes: [NOTE_STUB, NOTE_STUB] }
    ])('WHEN it holds $name THEN it comes back unchanged', ({ notes }) => {
      const parsed = noteListSchema.parse({ notes });

      expect(parsed).toStrictEqual({ notes });
    });

    it('WHEN one of its notes breaks the contract THEN the list is refused', () => {
      const notes = [NOTE_STUB, { ...NOTE_STUB, text: '' }];

      const result = noteListSchema.safeParse({ notes });

      expect(result.success).toBe(false);
    });
  });

  describe('GIVEN the parameters of a note address', () => {
    it('WHEN the id is a UUID THEN it comes back unchanged', () => {
      const parsed = noteParamsSchema.parse({ id: NOTE_STUB.id });

      expect(parsed).toStrictEqual({ id: NOTE_STUB.id });
    });

    it('WHEN the id is no UUID THEN it is refused', () => {
      const result = noteParamsSchema.safeParse({ id: 'abc' });

      expect(result.success).toBe(false);
    });
  });
});
