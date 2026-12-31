import { isBusyError } from './busy-error.util.ts';

const NO_ERROR = { errcode: 5 };

describe('FEATURE: busy error of the database', () => {
  describe('GIVEN something that was thrown', () => {
    it.each([
      { name: 'the error for a held lock', value: Object.assign(new Error('database is locked'), { errcode: 5 }), expected: true },
      { name: 'another database error', value: Object.assign(new Error('no such table'), { errcode: 1 }), expected: false },
      { name: 'an error without a number', value: new Error('database is locked'), expected: false },
      { name: 'no error', value: NO_ERROR, expected: false }
    ])('WHEN it is $name THEN the answer is $expected', ({ value, expected }) => {
      const isBusy = isBusyError(value);

      expect(isBusy).toBe(expected);
    });
  });
});
