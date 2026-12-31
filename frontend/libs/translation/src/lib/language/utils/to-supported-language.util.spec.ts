import { toSupportedLanguage } from './to-supported-language.util.ts';

describe('FEATURE: to supported language', () => {
  describe('GIVEN a value from outside', () => {
    it.each([
      { value: 'da', expected: 'da' },
      { value: 'fr', expected: undefined },
      { value: null, expected: undefined }
    ])('WHEN it is $value THEN the language is $expected', ({ value, expected }) => {
      const language = toSupportedLanguage(value);

      expect(language).toBe(expected);
    });
  });
});
