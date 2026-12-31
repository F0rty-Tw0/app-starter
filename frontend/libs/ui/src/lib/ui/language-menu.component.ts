import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { InputSignal, OutputEmitterRef, Signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';

import type { UiLanguageOption } from '../common/ui.type.ts';

/** The codes keep the type that the app gives them, so the app gets back one of its own languages. */
@Component({
  selector: 'app-language-menu',
  imports: [MatButton, MatMenu, MatMenuItem, MatMenuTrigger],
  templateUrl: './language-menu.component.html',
  styleUrl: './menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiLanguageMenuComponent<TCode extends string = string> {
  /** Names the menu, such as "Language". */
  public readonly label: InputSignal<string> = input.required<string>();
  public readonly language: InputSignal<TCode> = input.required<TCode>();
  public readonly languages: InputSignal<UiLanguageOption<TCode>[]> = input.required<UiLanguageOption<TCode>[]>();
  public readonly chosen: OutputEmitterRef<TCode> = output<TCode>();

  protected readonly languageName: Signal<string> = computed(() => {
    const code = this.language();
    const option = this.languages().find((language) => language.code === code);

    return option?.name ?? code;
  });

  protected readonly triggerLabel: Signal<string> = computed(() => `${this.label()}: ${this.languageName()}`);
}
