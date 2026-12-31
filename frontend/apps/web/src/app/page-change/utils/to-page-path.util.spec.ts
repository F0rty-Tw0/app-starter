import { toPagePath } from './to-page-path.util.ts';

describe('FEATURE: to page path', () => {
  describe('GIVEN the address of a page', () => {
    it.each([
      { address: '/en', expected: '/:lang' },
      { address: '/da', expected: '/:lang' },
      { address: '/en/notes', expected: '/:lang/notes' },
      { address: '/da/notes?page=2#top', expected: '/:lang/notes' },
      { address: '/en?a=/b', expected: '/:lang' },
      { address: '/english', expected: '/english' },
      { address: '/notes/en', expected: '/notes/en' },
      { address: '/', expected: '/' }
    ])('WHEN it is "$address" THEN the path is "$expected"', ({ address, expected }) => {
      const path = toPagePath(address);

      expect(path).toBe(expected);
    });
  });
});
