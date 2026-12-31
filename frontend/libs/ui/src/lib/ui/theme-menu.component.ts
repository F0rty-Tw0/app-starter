import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { InputSignal, OutputEmitterRef, Signal } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';

import type { UiThemeChoice, UiThemeMenuLabels } from '../common/ui.type.ts';

type ThemeOption = {
  readonly choice: UiThemeChoice;
  readonly label: string;
};

const CHOICES: UiThemeChoice[] = ['system', 'light', 'dark'];

@Component({
  selector: 'app-theme-menu',
  imports: [MatIconButton, MatMenu, MatMenuItem, MatMenuTrigger],
  templateUrl: './theme-menu.component.html',
  styleUrl: './menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiThemeMenuComponent {
  public readonly choice: InputSignal<UiThemeChoice> = input.required<UiThemeChoice>();
  public readonly labels: InputSignal<UiThemeMenuLabels> = input.required<UiThemeMenuLabels>();
  public readonly chosen: OutputEmitterRef<UiThemeChoice> = output<UiThemeChoice>();

  protected readonly options: Signal<ThemeOption[]> = computed(() => {
    const labels = this.labels();
    const toOption = (choice: UiThemeChoice): ThemeOption => {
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
