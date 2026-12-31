import { Service, effect, inject, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TitleStrategy } from '@angular/router';
import type { RouterStateSnapshot } from '@angular/router';

import { APP_NAME } from '@app/shared-common';
import { TranslocoService } from '@jsverse/transloco';

/** Takes the `title` of a route as a translation key. A route without one shows the name of the app alone. */
@Service()
export class PageTitleStrategy extends TitleStrategy {
  private readonly title: Title = inject(Title);
  private readonly transloco: TranslocoService = inject(TranslocoService);
  private readonly key: WritableSignal<string | undefined> = signal(undefined);

  public constructor() {
    super();

    // An address without a language keeps its page when the language changes, so no navigation updates the title then.
    effect(() => {
      this.show(this.key(), this.transloco.activeLang());
    });
  }

  public override updateTitle(snapshot: RouterStateSnapshot): void {
    this.key.set(this.buildTitle(snapshot));
  }

  private show(key: string | undefined, language: string): void {
    const pageName = key && this.transloco.translate<string>(key, {}, language);

    this.title.setTitle(pageName ? `${pageName} · ${APP_NAME}` : APP_NAME);
  }
}
