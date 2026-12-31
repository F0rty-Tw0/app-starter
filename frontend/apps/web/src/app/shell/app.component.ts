import { Component, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { APP_NAME, SUPPORTED_LANGUAGES } from '@app/shared-common';
import type { SupportedLanguage } from '@app/shared-common';
import { LanguageService } from '@app/translation';
import { UiLanguageMenuComponent, UiThemeMenuComponent } from '@app/ui';
import type { UiLanguageOption } from '@app/ui';
import { ThemeService } from '@app/web-kit';
import type { ThemeChoice } from '@app/web-kit';
import { TranslocoDirective } from '@jsverse/transloco';

// Each language in its own words, so that it is found by someone who cannot read the page.
const LANGUAGE_NAMES: Readonly<Record<SupportedLanguage, string>> = { en: 'English', da: 'Dansk' };

const toLanguageOption = (code: SupportedLanguage): UiLanguageOption<SupportedLanguage> => {
  const option: UiLanguageOption<SupportedLanguage> = { code, name: LANGUAGE_NAMES[code] };

  return option;
};

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, TranslocoDirective, UiLanguageMenuComponent, UiThemeMenuComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly languageService: LanguageService = inject(LanguageService);
  private readonly themeService: ThemeService = inject(ThemeService);

  protected readonly appName: string = APP_NAME;
  protected readonly languages: UiLanguageOption<SupportedLanguage>[] = SUPPORTED_LANGUAGES.map(toLanguageOption);
  protected readonly language: Signal<SupportedLanguage> = this.languageService.current;
  protected readonly theme: Signal<ThemeChoice> = this.themeService.choice;

  protected chooseLanguage(language: SupportedLanguage): void {
    // When the texts do not load, the page stays as it is and the error goes to the global error handler.
    void this.languageService.choose(language);
  }

  protected chooseTheme(theme: ThemeChoice): void {
    this.themeService.choose(theme);
  }
}
