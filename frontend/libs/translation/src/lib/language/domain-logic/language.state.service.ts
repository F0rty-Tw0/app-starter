import { Service, inject } from '@angular/core';
import type { Signal } from '@angular/core';

import type { SupportedLanguage } from '@app/shared-common';
import { Store } from '@ngxs/store';

import { LanguageSet } from '../data-access/+state/language.state.action.ts';
import { LanguageState } from '../data-access/+state/language.state.ts';

@Service()
export class LanguageStateService {
  private readonly store: Store = inject(Store);

  public get(): Signal<SupportedLanguage | undefined> {
    return this.store.selectSignal(LanguageState.selectChoice);
  }

  public set(choice: SupportedLanguage): void {
    this.store.dispatch(new LanguageSet(choice));
  }
}
