import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { InputSignal } from '@angular/core';

@Component({
  selector: 'app-notice',
  template: '<p class="notice" role="status">{{ message() }}</p>',
  styleUrl: './notice.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiNoticeComponent {
  public readonly message: InputSignal<string> = input.required<string>();
}
