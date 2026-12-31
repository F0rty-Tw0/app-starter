import { Component, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

import type { SupportedLanguage } from '@app/shared-common';
import { LanguageService } from '@app/translation';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-not-found',
  imports: [MatButton, RouterLink, TranslocoDirective],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.scss'
})
export class NotFoundComponent {
  protected readonly language: Signal<SupportedLanguage> = inject(LanguageService).current;
}
