import { HttpErrorResponse } from '@angular/common/http';

import { NEVER, firstValueFrom, timeout } from 'rxjs';

import { isRequestFailure } from './is-request-failure.util.ts';

describe('FEATURE: is request failure', () => {
  describe('GIVEN an answer that HttpClient takes for a failure', () => {
    it.each([
      { status: 0, expected: true },
      { status: 199, expected: true },
      { status: 200, expected: false },
      { status: 299, expected: false },
      { status: 300, expected: true },
      { status: 404, expected: true },
      { status: 500, expected: true }
    ])('WHEN its status is $status THEN the result is $expected', ({ status, expected }) => {
      const isFailure = isRequestFailure(new HttpErrorResponse({ status }));

      expect(isFailure).toBe(expected);
    });
  });

  describe('GIVEN another error', () => {
    it.each([
      { name: 'a fault in the code', error: new TypeError('Broken'), expected: false },
      { name: 'no error at all', error: undefined, expected: false }
    ])('WHEN it is $name THEN the result is $expected', ({ error, expected }) => {
      const isFailure = isRequestFailure(error);

      expect(isFailure).toBe(expected);
    });
  });

  describe('GIVEN a request without an answer', () => {
    it('WHEN its time limit ends THEN the result is true', async () => {
      const answer$ = NEVER.pipe(timeout(1));

      const [result] = await Promise.allSettled([firstValueFrom(answer$)]);
      const isFailure = result.status === 'rejected' && isRequestFailure(result.reason);

      expect(isFailure).toBe(true);
    });
  });
});
