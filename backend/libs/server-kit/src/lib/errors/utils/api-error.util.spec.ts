import { HttpException } from '../common/http.exception.ts';
import { toApiError } from './api-error.util.ts';

const NO_ERROR = { statusCode: 404, message: 'secret' };

const INTERNAL = { statusCode: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong', requestId: 'r1' };

describe('FEATURE: answer for an error', () => {
  describe('GIVEN an exception of our own', () => {
    it('WHEN it has a status from 500 THEN its text is still sent', () => {
      const answer = toApiError(new HttpException(503, 'BUSY', 'Try later'), 'r1');

      expect(answer).toStrictEqual({ statusCode: 503, code: 'BUSY', message: 'Try later', requestId: 'r1' });
    });
  });

  describe('GIVEN another error with a status', () => {
    it('WHEN it has no code THEN a general code is sent', () => {
      const error = Object.assign(new Error('Too long'), { statusCode: 414 });

      const answer = toApiError(error, 'r1');

      expect(answer).toStrictEqual({ statusCode: 414, code: 'REQUEST_FAILED', message: 'Too long', requestId: 'r1' });
    });

    it.each([{ statusCode: 399 }, { statusCode: 500 }, { statusCode: '404' }])(
      'WHEN the status is $statusCode THEN the text is hidden',
      ({ statusCode }) => {
        const error = Object.assign(new Error('secret'), { statusCode });

        const answer = toApiError(error, 'r1');

        expect(answer).toStrictEqual(INTERNAL);
      }
    );
  });

  describe('GIVEN something else that was thrown', () => {
    it.each([{ value: new Error('secret') }, { value: 'secret' }, { value: null }, { value: NO_ERROR }])(
      'WHEN it is $value THEN the text is hidden',
      ({ value }) => {
        const answer = toApiError(value, 'r1');

        expect(answer).toStrictEqual(INTERNAL);
      }
    );
  });
});
