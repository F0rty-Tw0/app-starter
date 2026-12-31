import { ChangeDetectionStrategy, Component } from '@angular/core';

import { APP_NAME } from '@app/shared-common';
import { UiNoticeComponent } from '@app/ui';

@Component({
  selector: 'app-root',
  imports: [UiNoticeComponent],
  template: '<app-notice [message]="appName" />',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  protected readonly appName: string = APP_NAME;
}
