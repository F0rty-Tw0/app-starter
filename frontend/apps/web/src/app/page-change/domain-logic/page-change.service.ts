import { Service, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';

import { filter, map } from 'rxjs';
import type { Observable } from 'rxjs';

import { toPagePath } from '../utils/to-page-path.util.ts';

@Service()
export class PageChangeService {
  private readonly router: Router = inject(Router);

  private readonly pageChange$: Observable<string> = this.router.events.pipe(
    filter((event) => event instanceof NavigationEnd),
    filter((event) => this.isOtherPage(event.urlAfterRedirects)),
    map((event) => toPagePath(event.urlAfterRedirects))
  );

  /** The path of the page that took the place of another one. `null` during the first page, in whatever language it shows. */
  public readonly nextPage: Signal<string | null> = toSignal(this.pageChange$, { initialValue: null });

  private isOtherPage(address: string): boolean {
    const pageBefore = this.router.lastSuccessfulNavigation()?.previousNavigation?.finalUrl;

    if (!pageBefore) return false;

    const addressBefore = this.router.serializeUrl(pageBefore);

    return toPagePath(address) !== toPagePath(addressBefore);
  }
}
