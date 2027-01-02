import { isSupportedLanguage } from './is-supported-language.util.ts';

describe('FEATURE: is supported language', () => {
  describe('GIVEN a value from outside', () => {
    it.each([
      { value: 'en', expected: true },
      { value: 'da', expected: true },
      { value: 'fr', expected: false },
      { value: null, expected: false }
    ])('WHEN it is $value THEN the answer is $expected', ({ value, expected }) => {
      const isSupported = isSupportedLanguage(value);

      expect(isSupported).toBe(expected);
    });
  });
});
