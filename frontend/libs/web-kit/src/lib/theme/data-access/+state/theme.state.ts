import { Injectable } from '@angular/core';

import { Action, Selector, State } from '@ngxs/store';
import type { StateContext } from '@ngxs/store';

import { THEME_STATE_INITIAL } from '../../common/theme.const.ts';
import type { ThemeChoice, ThemeStateModel } from '../../common/theme.type.ts';
import { toThemeChoice } from '../../utils/to-theme-choice.util.ts';
import { ThemeSet } from './theme.state.action.ts';
import { THEME_STATE_TOKEN } from './theme.state.token.ts';

@State<ThemeStateModel>({ name: THEME_STATE_TOKEN, defaults: THEME_STATE_INITIAL })
@Injectable({ providedIn: 'root' })
export class ThemeState {
  @Selector()
  public static selectChoice(state: ThemeStateModel): ThemeChoice {
    return toThemeChoice(state.choice);
  }

  @Action(ThemeSet)
  public set({ patchState }: StateContext<ThemeStateModel>, { choice }: ThemeSet): void {
    patchState({ choice });
  }
}
