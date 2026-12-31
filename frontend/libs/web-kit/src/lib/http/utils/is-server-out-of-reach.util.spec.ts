import { HttpErrorResponse } from '@angular/common/http';

import { isServerOutOfReach } from './is-server-out-of-reach.util.ts';

describe('FEATURE: is server out of reach', () => {
  describe('GIVEN a failed request', () => {
    it.each([
      { status: 0, expected: true },
      { status: 200, expected: false },
      { status: 404, expected: false },
      { status: 499, expected: false },
      { status: 500, expected: true },
      { status: 503, expected: true }
    ])('WHEN its status is $status THEN the result is $expected', ({ status, expected }) => {
      const isOutOfReach = isServerOutOfReach(new HttpErrorResponse({ status }));

      expect(isOutOfReach).toBe(expected);
    });
  });

  describe('GIVEN another error', () => {
    it('WHEN it is checked THEN the result is false', () => {
      const isOutOfReach = isServerOutOfReach(new Error('Broken'));

      expect(isOutOfReach).toBe(false);
    });
  });
});
