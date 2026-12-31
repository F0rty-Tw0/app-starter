import { Component, effect, inject, viewChild } from '@angular/core';
import type { ElementRef, Signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { APP_NAME, SUPPORTED_LANGUAGES } from '@app/shared-common';
import type { SupportedLanguage } from '@app/shared-common';
import { ThemeService, UiThemeMenuComponent } from '@app/theme';
import type { ThemeChoice } from '@app/theme';
import { LanguageService, UiLanguageMenuComponent } from '@app/translation';
import type { UiLanguageOption } from '@app/translation';
import { UiNoticeComponent } from '@app/ui';
import { TranslocoDirective } from '@jsverse/transloco';

import { PageChangeService } from '../page-change/domain-logic/page-change.service.ts';
import { LOAD_FAILURE_TEXTS } from '../page-load/common/page-load.const.ts';
import type { LoadFailureTexts } from '../page-load/common/page-load.type.ts';
import { PageLoadService } from '../page-load/domain-logic/page-load.service.ts';

// Each language in its own words, so that it is found by someone who cannot read the page.
const LANGUAGE_NAMES: Readonly<Record<SupportedLanguage, string>> = { en: 'English', da: 'Dansk' };

const toLanguageOption = (code: SupportedLanguage): UiLanguageOption<SupportedLanguage> => {
  const option: UiLanguageOption<SupportedLanguage> = { code, name: LANGUAGE_NAMES[code] };

  return option;
};

const reloadPage = (): void => {
  globalThis.location.reload();
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, TranslocoDirective, UiLanguageMenuComponent, UiNoticeComponent, UiThemeMenuComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly languageService: LanguageService = inject(LanguageService);
  private readonly main: Signal<ElementRef<HTMLElement>> = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly nextPage: Signal<string | null> = inject(PageChangeService).nextPage;
  private readonly pageLoadService: PageLoadService = inject(PageLoadService);
  private readonly themeService: ThemeService = inject(ThemeService);

  protected readonly appName: string = APP_NAME;
  protected readonly languages: UiLanguageOption<SupportedLanguage>[] = SUPPORTED_LANGUAGES.map(toLanguageOption);
  protected readonly language: Signal<SupportedLanguage> = this.languageService.current;
  protected readonly failedLanguage: Signal<SupportedLanguage | null> = this.pageLoadService.failedLanguage;
  protected readonly failureTexts: Readonly<Record<SupportedLanguage, LoadFailureTexts>> = LOAD_FAILURE_TEXTS;
  protected readonly reload: () => void = reloadPage;
  protected readonly theme: Signal<ThemeChoice> = this.themeService.choice;

  public constructor() {
    // The pressed link is gone with its page. Without this a keyboard or a screen reader starts at the top again.
    effect(() => {
      if (this.nextPage() !== null) this.main().nativeElement.focus();
    });
  }

  protected chooseLanguage(language: SupportedLanguage): void {
    // When the texts do not load, the page stays as it is, a notice shows and the error goes to the global error handler.
    void this.pageLoadService.chooseLanguage(language);
  }

  protected chooseTheme(theme: ThemeChoice): void {
    this.themeService.choose(theme);
  }
}
