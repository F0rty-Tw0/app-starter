import { findNoteTextProblem } from './find-note-text-problem.util.ts';

describe('FEATURE: find note text problem', () => {
  describe('GIVEN a text without spaces around it', () => {
    it.each([
      { name: 'no characters', text: '', problem: 'notes.field.empty' },
      { name: 'one character', text: 'a', problem: undefined },
      { name: '200 characters', text: 'a'.repeat(200), problem: undefined },
      { name: '201 characters', text: 'a'.repeat(201), problem: 'notes.field.tooLong' }
    ])('WHEN it has $name THEN the problem is $problem', ({ text, problem }) => {
      expect(findNoteTextProblem(text)).toBe(problem);
    });
  });
});
