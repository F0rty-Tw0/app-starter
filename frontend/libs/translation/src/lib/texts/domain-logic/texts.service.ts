import { DOCUMENT, Service, inject, signal } from '@angular/core';
import type { Signal, WritableSignal } from '@angular/core';

import { DEFAULT_LANGUAGE } from '@app/shared-common';
import type { SupportedLanguage } from '@app/shared-common';
import { TranslocoService } from '@jsverse/transloco';
import type { Translation } from '@jsverse/transloco';
import { catchError, defer, map, throwError } from 'rxjs';
import type { Observable } from 'rxjs';

import { TextsLoader } from '../data-access/texts.loader.ts';

@Service()
export class TextsService {
  private readonly document: Document = inject(DOCUMENT);
  private readonly loader: TextsLoader = inject(TextsLoader);
  private readonly transloco: TranslocoService = inject(TranslocoService);
  private readonly shown: WritableSignal<SupportedLanguage> = signal(DEFAULT_LANGUAGE);
  private wanted: SupportedLanguage = DEFAULT_LANGUAGE;

  public readonly language: Signal<SupportedLanguage> = this.shown.asReadonly();

  /** Loads the texts of a language and shows them, unless another language was asked for meanwhile. */
  public activate$(language: SupportedLanguage): Observable<void> {
    const load$ = defer(() => this.load$(language));
    // Transloco's own error does not say which language it was, nor what went wrong.
    const nameLanguage = (error: unknown): Observable<never> => {
      const cause = this.loader.readFailure(language) ?? error;

      return throwError(() => new Error(`The texts in "${language}" did not load`, { cause }));
    };

    return load$.pipe(
      catchError(nameLanguage),
      map(() => this.show(language))
    );
  }

  private load$(language: SupportedLanguage): Observable<Translation> {
    this.wanted = language;

    return this.transloco.load(language);
  }

  private show(language: SupportedLanguage): void {
    if (this.wanted !== language) return;

    this.transloco.setActiveLang(language);
    this.document.documentElement.lang = language;
    this.shown.set(language);
  }
}
