import type { ThemeChoice } from '../common/theme.type.ts';

export const toThemeChoice = (value: unknown): ThemeChoice => {
  if (value === 'light' || value === 'dark') return value;

  return 'system';
};
