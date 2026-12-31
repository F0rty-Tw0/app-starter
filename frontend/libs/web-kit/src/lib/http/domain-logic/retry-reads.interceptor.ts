import type { HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';

import { retry, throwError, timer } from 'rxjs';
import type { Observable } from 'rxjs';

import { RETRY_COUNT, RETRY_WAIT_MS } from '../common/retry.const.ts';
import { isServerOutOfReach } from '../utils/is-server-out-of-reach.util.ts';

const waitBeforeRetry$ = (error: unknown): Observable<number> => {
  const isWorthRetrying = isServerOutOfReach(error);

  if (isWorthRetrying) return timer(RETRY_WAIT_MS);

  return throwError(() => error);
};

/** Never sends a write again: a failed answer does not tell whether the server had saved something before. */
export const retryReadsInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  if (request.method !== 'GET') return next(request);

  return next(request).pipe(retry({ count: RETRY_COUNT, delay: waitBeforeRetry$ }));
};
