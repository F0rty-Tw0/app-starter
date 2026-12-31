import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { InputSignal, OutputEmitterRef, Signal } from '@angular/core';
import { MatButton } from '@angular/material/button';

import type { UiNoticeKind } from '../common/ui.type.ts';

/** A message that a screen reader reads out when it appears: an error at once, an info when there is a pause. */
@Component({
  selector: 'app-notice',
  imports: [MatButton],
  templateUrl: './notice.component.html',
  styleUrl: './notice.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiNoticeComponent {
  public readonly message: InputSignal<string> = input.required<string>();
  public readonly kind: InputSignal<UiNoticeKind> = input<UiNoticeKind>('info');
  /** Without a label there is no button. */
  public readonly actionLabel: InputSignal<string | undefined> = input<string>();
  public readonly action: OutputEmitterRef<void> = output();

  protected readonly role: Signal<string> = computed(() => (this.kind() === 'error' ? 'alert' : 'status'));
}
