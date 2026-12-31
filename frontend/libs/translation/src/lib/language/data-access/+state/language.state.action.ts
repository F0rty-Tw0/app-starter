import type { SupportedLanguage } from '@app/shared-common';

export class LanguageSet {
  public static readonly type: string = '[Language] Set';

  public readonly choice: SupportedLanguage;

  public constructor(choice: SupportedLanguage) {
    this.choice = choice;
  }
}
