import { cleanAddresses } from './clean-addresses.util.ts';

describe('FEATURE: clean addresses', () => {
  describe('GIVEN a text with an address in it', () => {
    it.each([
      { text: 'Failed for /api/notes?token=abc: 500 Error', expected: 'Failed for /api/notes: 500 Error' },
      { text: 'at run (http://host/main.js?v=1a2b:10:5)', expected: 'at run (http://host/main.js:10:5)' },
      { text: 'at http://host/main.js?v=1a2b:10:5', expected: 'at http://host/main.js:10:5' },
      { text: 'Open "/a?name=(x)&token=y" now', expected: 'Open "/a" now' },
      { text: '/a?b=1 and /c?d=2', expected: '/a and /c' },
      { text: 'Bad link ?token=abc', expected: 'Bad link ' },
      { text: 'Failed for /en#access_token=abc: 500 Error', expected: 'Failed for /en: 500 Error' },
      { text: 'at run (http://host/en#token=a/b:10:5)', expected: 'at run (http://host/en:10:5)' },
      { text: 'Open "http://host#token" now', expected: 'Open "http://host" now' },
      { text: '/a?b=1#c and /d#e?f=2', expected: '/a and /d' }
    ])('WHEN it is "$text" THEN the query string and the fragment are gone', ({ text, expected }) => {
      const cleaned = cleanAddresses(text);

      expect(cleaned).toBe(expected);
    });
  });

  describe('GIVEN a text without an address', () => {
    it.each([
      '',
      'Is it on?',
      '(really?) yes',
      'Cannot read a?.b',
      'Is it on? No',
      'Issue #5 is open',
      'at Notes.#load (/main.js:1:2)'
    ])('WHEN it is "%s" THEN it stays as it is', (text) => {
      const cleaned = cleanAddresses(text);

      expect(cleaned).toBe(text);
    });
  });
});
