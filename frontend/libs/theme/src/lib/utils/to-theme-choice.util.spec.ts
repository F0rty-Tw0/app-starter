import { toThemeChoice } from './to-theme-choice.util.ts';

describe('FEATURE: to theme choice', () => {
  describe('GIVEN a stored value', () => {
    it.each([
      { value: 'light', expected: 'light' },
      { value: 'dark', expected: 'dark' },
      { value: 'system', expected: 'system' },
      { value: 'purple', expected: 'system' },
      { value: null, expected: 'system' }
    ])('WHEN it is $value THEN the choice is $expected', ({ value, expected }) => {
      const choice = toThemeChoice(value);

      expect(choice).toBe(expected);
    });
  });
});
