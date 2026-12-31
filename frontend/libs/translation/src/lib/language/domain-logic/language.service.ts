import { Service, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { Router } from '@angular/router';

import { DEFAULT_LANGUAGE } from '@app/shared-common';
import type { SupportedLanguage } from '@app/shared-common';
import { firstValueFrom } from 'rxjs';
import type { Observable } from 'rxjs';

import { TextsService } from '../../texts/domain-logic/texts.service.ts';
import { BROWSER_LANGUAGES } from '../data-access/browser-languages.token.ts';
import { findSupportedLanguage } from '../utils/find-supported-language.util.ts';
import { readLanguage, replaceLanguage } from '../utils/language-address.util.ts';
import { LanguageStateService } from './language.state.service.ts';

@Service()
export class LanguageService {
  private readonly browserLanguages: string[] = inject(BROWSER_LANGUAGES);
  private readonly router: Router = inject(Router);
  private readonly state: LanguageStateService = inject(LanguageStateService);
  private readonly texts: TextsService = inject(TextsService);
  private readonly saved: Signal<SupportedLanguage | undefined> = this.state.get();

  /** The language that the page shows now. */
  public readonly current: Signal<SupportedLanguage> = this.texts.language;

  /** The language for an address that names none: the saved one, else the first of the browser that the app has, else the default. */
  public preferred(): SupportedLanguage {
    return this.saved() ?? findSupportedLanguage(this.browserLanguages) ?? DEFAULT_LANGUAGE;
  }

  /** The language that an address names, else the preferred one. */
  public findFor(address: string): SupportedLanguage {
    return readLanguage(address) ?? this.preferred();
  }

  /** Shows the language for an address. */
  public showFor$(address: string): Observable<void> {
    return this.texts.activate$(this.findFor(address));
  }

  /** Saves the language and shows the open page in it. Fails when its texts do not load. */
  public async choose(language: SupportedLanguage): Promise<void> {
    this.state.set(language);

    const address = this.router.url;
    const addressLanguage = readLanguage(address);

    if (addressLanguage) {
      await this.router.navigateByUrl(replaceLanguage(address, language));
    } else {
      await firstValueFrom(this.showFor$(address));
    }
  }
}
