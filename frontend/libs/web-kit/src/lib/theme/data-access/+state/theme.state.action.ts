import type { ThemeChoice } from '../../common/theme.type.ts';

export class ThemeSet {
  public static readonly type: string = '[Theme] Set';

  public readonly choice: ThemeChoice;

  public constructor(choice: ThemeChoice) {
    this.choice = choice;
  }
}
