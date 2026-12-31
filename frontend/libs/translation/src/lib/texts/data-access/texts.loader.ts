import { Service, inject } from '@angular/core';

import type { Translation, TranslocoLoader } from '@jsverse/transloco';
import { defer, map, tap, throwError } from 'rxjs';
import type { Observable } from 'rxjs';

import { isSupportedLanguage } from '../../language/utils/is-supported-language.util.ts';
import type { TextFile, TextLoaders } from '../common/texts.type.ts';
import { TEXT_LOADERS } from './text-loaders.token.ts';

@Service()
export class TextsLoader implements TranslocoLoader {
  private readonly loaders: TextLoaders = inject(TEXT_LOADERS);
  private readonly failures: Map<string, unknown> = new Map<string, unknown>();

  /** What stopped the file of a language the last time. Transloco drops it and throws an error of its own. */
  public readFailure(language: string): unknown {
    return this.failures.get(language);
  }

  // eslint-disable-next-line @smarttools/rxjs/finnish -- Transloco sets this name
  public getTranslation(language: string): Observable<Translation> {
    if (!isSupportedLanguage(language)) return throwError(() => new Error(`There are no texts in "${language}"`));

    // An `import()` runs again on each try, so a language that failed once can still load later.
    const file$ = defer(async () => this.loaders[language]());

    const error = (failure: unknown): void => {
      this.failures.set(language, failure);
    };

    return file$.pipe(
      tap({ error }),
      map((file: TextFile) => file.default)
    );
  }
}
