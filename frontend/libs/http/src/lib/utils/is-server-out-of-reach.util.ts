import { HttpErrorResponse } from '@angular/common/http';

/** Status 0 means that no answer came back, as when a phone loses its connection for a moment. */
export const isServerOutOfReach = (error: unknown): boolean => {
  if (!(error instanceof HttpErrorResponse)) return false;

  return error.status === 0 || error.status >= 500;
};
