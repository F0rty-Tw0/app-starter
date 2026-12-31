import { Location } from '@angular/common';
import { Service, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationError, NavigationSkipped, NavigationStart, Router } from '@angular/router';
import type { Event } from '@angular/router';

import type { SupportedLanguage } from '@app/shared-common';
import { LanguageService } from '@app/translation';
import { Subject, filter, map, merge, tap } from 'rxjs';
import type { Observable } from 'rxjs';

type NavigationResult = NavigationEnd | NavigationError;

const isResult = (event: Event): event is NavigationResult => event instanceof NavigationEnd || event instanceof NavigationError;

/** Knows whether a page, or the texts of a language, could not be loaded. It has to start before the first navigation. */
@Service()
export class PageLoadService {
  private readonly languageService: LanguageService = inject(LanguageService);
  private readonly location: Location = inject(Location);
  private readonly router: Router = inject(Router);

  /** The language chosen last, until the router takes over: then its events tell how the page went. */
  private lastChoice: SupportedLanguage | null = null;

  private readonly afterChoice$: Subject<SupportedLanguage | null> = new Subject<SupportedLanguage | null>();
  private readonly afterNavigation$: Observable<SupportedLanguage | null> = this.router.events.pipe(
    tap((event) => {
      this.endChoice(event);
    }),
    filter(isResult),
    tap((event) => {
      this.keepFirstAddress(event);
    }),
    map((event) => this.findFailedLanguage(event))
  );

  /** The language of what did not load, or `null`. The page can still show another one. */
  public readonly failedLanguage: Signal<SupportedLanguage | null> = toSignal(merge(this.afterChoice$, this.afterNavigation$), {
    initialValue: null
  });

  /** An address without a language changes its language without a navigation, so no event tells how that went. */
  public async chooseLanguage(language: SupportedLanguage): Promise<void> {
    this.lastChoice = language;

    try {
      await this.languageService.choose(language);
    } catch (error) {
      if (this.lastChoice === language) this.afterChoice$.next(language);

      throw error;
    }

    const shownPage = this.router.lastSuccessfulNavigation();

    // Without a page there is still nothing to see, whatever the language.
    if (shownPage && this.lastChoice === language) this.afterChoice$.next(null);
  }

  /** An address that is already open is skipped: no navigation starts, and nothing new shows. */
  private endChoice(event: Event): void {
    if (event instanceof NavigationStart || event instanceof NavigationSkipped) this.lastChoice = null;
  }

  /** After a failure the router puts back the address before. For the first page that is "/", and a reload would open another page. */
  private keepFirstAddress(event: NavigationResult): void {
    const shownPage = this.router.lastSuccessfulNavigation();

    if (event instanceof NavigationError && !shownPage) this.location.replaceState(event.url);
  }

  private findFailedLanguage(event: NavigationResult): SupportedLanguage | null {
    if (event instanceof NavigationEnd) return null;

    return this.languageService.findFor(event.url);
  }
}
