import { millisecondsBetween } from './milliseconds.util.ts';

describe('FEATURE: milliseconds between two moments', () => {
  describe('GIVEN two moments', () => {
    it('WHEN they are compared THEN the result has at most two decimals', () => {
      const milliseconds = millisecondsBetween(10, 12.34567);

      expect(milliseconds).toBe(2.35);
    });
  });
});
