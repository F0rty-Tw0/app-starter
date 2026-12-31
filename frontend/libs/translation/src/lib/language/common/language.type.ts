export type LanguageStateModel = {
  /** Unknown, because it comes from the storage of the browser, where it can be old or changed by hand. */
  readonly choice: unknown;
};

export type UiLanguageOption<TCode extends string = string> = {
  /** A language tag, such as "da". */
  readonly code: TCode;
  /** The name of the language in that language, such as "Dansk". */
  readonly name: string;
};
