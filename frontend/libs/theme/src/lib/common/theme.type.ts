export type ThemeChoice = 'system' | 'light' | 'dark';

export type ThemeStateModel = {
  /** Unknown, because it comes from the storage of the browser, where it can be old or changed by hand. */
  readonly choice: unknown;
};

export type UiThemeMenuLabels = {
  /** Names the menu, such as "Theme". */
  readonly menu: string;
  readonly system: string;
  readonly light: string;
  readonly dark: string;
};
