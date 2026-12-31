import { Injectable } from '@angular/core';

import type { SupportedLanguage } from '@app/shared-common';
import { Action, Selector, State } from '@ngxs/store';
import type { StateContext } from '@ngxs/store';

import { LANGUAGE_STATE_INITIAL } from '../../common/language.const.ts';
import type { LanguageStateModel } from '../../common/language.type.ts';
import { toSupportedLanguage } from '../../utils/to-supported-language.util.ts';
import { LanguageSet } from './language.state.action.ts';
import { LANGUAGE_STATE_TOKEN } from './language.state.token.ts';

@State<LanguageStateModel>({ name: LANGUAGE_STATE_TOKEN, defaults: LANGUAGE_STATE_INITIAL })
@Injectable({ providedIn: 'root' })
export class LanguageState {
  @Selector()
  public static selectChoice(state: LanguageStateModel): SupportedLanguage | undefined {
    return toSupportedLanguage(state.choice);
  }

  @Action(LanguageSet)
  public set({ patchState }: StateContext<LanguageStateModel>, { choice }: LanguageSet): void {
    patchState({ choice });
  }
}
