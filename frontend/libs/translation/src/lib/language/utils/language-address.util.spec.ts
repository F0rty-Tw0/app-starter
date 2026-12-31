import { readLanguage, replaceLanguage } from './language-address.util.ts';

describe('FEATURE: language address', () => {
  describe('GIVEN an address inside the app', () => {
    it.each([
      { address: '/en', expected: 'en' },
      { address: '/da/notes', expected: 'da' },
      { address: '/da?sort=new', expected: 'da' },
      { address: '/da#top', expected: 'da' },
      { address: '/da;view=list/notes', expected: 'da' },
      { address: '/fr/notes', expected: undefined },
      { address: '/notes/da', expected: undefined },
      { address: '/english', expected: undefined },
      { address: '/', expected: undefined }
    ])('WHEN the language of $address is read THEN it is $expected', ({ address, expected }) => {
      const language = readLanguage(address);

      expect(language).toBe(expected);
    });

    it.each([
      { address: '/en', expected: '/da' },
      { address: '/en/notes/en', expected: '/da/notes/en' },
      { address: '/en/notes?from=/en#en', expected: '/da/notes?from=/en#en' },
      { address: '/en?sort=new', expected: '/da?sort=new' }
    ])('WHEN $address changes to Danish THEN it is $expected', ({ address, expected }) => {
      const danishAddress = replaceLanguage(address, 'da');

      expect(danishAddress).toBe(expected);
    });
  });
});
