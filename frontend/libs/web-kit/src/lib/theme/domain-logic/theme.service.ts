import { DOCUMENT, Service, effect, inject } from '@angular/core';
import type { Signal } from '@angular/core';

import type { ThemeChoice } from '../common/theme.type.ts';
import { ThemeStateService } from './theme.state.service.ts';

@Service()
export class ThemeService {
  private readonly document: Document = inject(DOCUMENT);
  private readonly state: ThemeStateService = inject(ThemeStateService);

  public readonly choice: Signal<ThemeChoice> = this.state.get();

  public constructor() {
    effect(() => {
      this.show(this.choice());
    });
  }

  public choose(choice: ThemeChoice): void {
    this.state.set(choice);
  }

  private show(choice: ThemeChoice): void {
    this.document.documentElement.style.colorScheme = choice === 'system' ? 'light dark' : choice;
  }
}
