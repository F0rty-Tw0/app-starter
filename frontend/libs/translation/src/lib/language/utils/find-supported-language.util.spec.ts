import { findSupportedLanguage } from './find-supported-language.util.ts';

describe('FEATURE: find supported language', () => {
  describe('GIVEN the language tags of a browser', () => {
    it.each([
      { tags: ['da'], expected: 'da' },
      { tags: ['fr', 'da-DK'], expected: 'da' },
      { tags: ['EN-us', 'da'], expected: 'en' },
      { tags: ['dan', 'fr'], expected: undefined },
      { tags: [], expected: undefined }
    ])('WHEN they are $tags THEN the language is $expected', ({ tags, expected }) => {
      const language = findSupportedLanguage(tags);

      expect(language).toBe(expected);
    });
  });
});
