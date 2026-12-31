import { Service, inject } from '@angular/core';
import type { Signal } from '@angular/core';

import { Store } from '@ngxs/store';

import type { ThemeChoice } from '../common/theme.type.ts';
import { ThemeSet } from '../data-access/+state/theme.state.action.ts';
import { ThemeState } from '../data-access/+state/theme.state.ts';

@Service()
export class ThemeStateService {
  private readonly store: Store = inject(Store);

  public get(): Signal<ThemeChoice> {
    return this.store.selectSignal(ThemeState.selectChoice);
  }

  public set(choice: ThemeChoice): void {
    this.store.dispatch(new ThemeSet(choice));
  }
}
