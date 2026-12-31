import { Component, computed, input, output } from '@angular/core';
import type { InputSignal, OutputEmitterRef, Signal } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';

import type { ThemeChoice, UiThemeMenuLabels } from '../common/theme.type.ts';

type ThemeOption = {
  readonly choice: ThemeChoice;
  readonly label: string;
};

const CHOICES: ThemeChoice[] = ['system', 'light', 'dark'];

@Component({
  selector: 'app-theme-menu',
  imports: [MatIconButton, MatMenu, MatMenuItem, MatMenuTrigger],
  templateUrl: './theme-menu.component.html',
  styleUrl: './theme-menu.component.scss'
})
export class UiThemeMenuComponent {
  public readonly choice: InputSignal<ThemeChoice> = input.required<ThemeChoice>();
  public readonly labels: InputSignal<UiThemeMenuLabels> = input.required<UiThemeMenuLabels>();
  public readonly chosen: OutputEmitterRef<ThemeChoice> = output<ThemeChoice>();

  protected readonly options: Signal<ThemeOption[]> = computed(() => {
    const labels = this.labels();
    const toOption = (choice: ThemeChoice): ThemeOption => {
      const option: ThemeOption = { choice, label: labels[choice] };

      return option;
    };

    return CHOICES.map(toOption);
  });

  protected readonly triggerLabel: Signal<string> = computed(() => {
    const labels = this.labels();

    return `${labels.menu}: ${labels[this.choice()]}`;
  });
}
