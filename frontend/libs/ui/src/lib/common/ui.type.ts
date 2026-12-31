export type UiNoticeKind = 'info' | 'error';

export type UiThemeChoice = 'system' | 'light' | 'dark';

export type UiThemeMenuLabels = {
  /** Names the menu, such as "Theme". */
  readonly menu: string;
  readonly system: string;
  readonly light: string;
  readonly dark: string;
};

export type UiLanguageOption<TCode extends string = string> = {
  /** A language tag, such as "da". */
  readonly code: TCode;
  /** The name of the language in that language, such as "Dansk". */
  readonly name: string;
};
