import { HttpErrorResponse } from '@angular/common/http';

import { TimeoutError } from 'rxjs';

const SUCCESS_START = 200;
const SUCCESS_END = 299;

/**
 * A request that failed on the way or was refused: the server knows of it, or could not be reached. HttpClient also
 * fails for a success that it cannot read. That is a fault in the code, and the server does not know of it.
 */
export const isRequestFailure = (error: unknown): boolean => {
  if (error instanceof TimeoutError) return true;

  if (!(error instanceof HttpErrorResponse)) return false;

  return error.status < SUCCESS_START || error.status > SUCCESS_END;
};
