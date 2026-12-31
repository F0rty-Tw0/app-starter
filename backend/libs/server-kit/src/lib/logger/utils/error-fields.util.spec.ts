import { errorFields } from './error-fields.util.ts';

describe('FEATURE: fields of an error', () => {
  describe('GIVEN an error', () => {
    it('WHEN it has a cause THEN message and stack name the cause too', () => {
      const cause = new Error('disk full');

      const fields = errorFields(new TypeError('not saved', { cause }));

      expect(fields).toMatchObject({ type: 'TypeError', message: 'not saved: disk full' });
      expect(fields.stack).toContain('caused by: Error: disk full');
    });

    it.each([
      { name: 'a text', code: 'SQLITE_BUSY', expected: 'SQLITE_BUSY' },
      { name: 'a number', code: 5, expected: '5' },
      { name: 'something else', code: {}, expected: undefined }
    ])('WHEN its code is $name THEN the code is $expected', ({ code, expected }) => {
      const error = Object.assign(new Error('busy'), { code });

      const fields = errorFields(error);

      expect(fields.code).toBe(expected);
    });

    it('WHEN it has no code THEN there is none', () => {
      const fields = errorFields(new Error('busy'));

      expect(fields.code).toBeUndefined();
    });
  });

  describe('GIVEN a thrown value that is no error', () => {
    const withoutPrototype: unknown = Object.create(null);

    it.each([
      { name: 'a text', value: 'broken', type: 'string', message: 'broken' },
      { name: 'nothing', value: undefined, type: 'undefined', message: 'undefined' },
      { name: 'an object without a prototype', value: withoutPrototype, type: 'object', message: '[Object: null prototype] {}' }
    ])('WHEN it is $name THEN type and message describe it', ({ value, type, message }) => {
      const fields = errorFields(value);

      expect(fields).toStrictEqual({ type, message });
    });
  });
});
