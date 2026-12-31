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

  describe('GIVEN an error of Fastify', () => {
    it('WHEN its status is from 400 to 499 THEN its status, code and text are sent', () => {
      const error = Object.assign(new Error('Too long'), { statusCode: 414, code: 'FST_ERR_MAX_PARAM_LENGTH' });

      const answer = toApiError(error, 'r1');

      expect(answer).toStrictEqual({ statusCode: 414, code: 'FST_ERR_MAX_PARAM_LENGTH', message: 'Too long', requestId: 'r1' });
    });

    it('WHEN it says that the input is wrong THEN our own code is sent', () => {
      const error = Object.assign(new Error('body/name Too small'), { statusCode: 400, code: 'FST_ERR_VALIDATION' });

      const answer = toApiError(error, 'r1');

      expect(answer).toStrictEqual({ statusCode: 400, code: 'INVALID_INPUT', message: 'body/name Too small', requestId: 'r1' });
    });

    it.each([{ statusCode: 399 }, { statusCode: 500 }, { statusCode: '404' }])(
      'WHEN its status is $statusCode THEN the text is hidden',
      ({ statusCode }) => {
        const error = Object.assign(new Error('secret'), { statusCode, code: 'FST_ERR_OTHER' });

        const answer = toApiError(error, 'r1');

        expect(answer).toStrictEqual(INTERNAL);
      }
    );
  });

  describe('GIVEN an error of an outside service with a status of its own', () => {
    it.each([
      { name: 'a code', error: Object.assign(new Error('secret'), { statusCode: 401, code: 'api_key_invalid' }) },
      { name: 'no code', error: Object.assign(new Error('secret'), { statusCode: 404 }) },
      { name: 'a code that is a number', error: Object.assign(new Error('secret'), { statusCode: 404, code: 404 }) },
      { name: 'the status of a rate limit', error: Object.assign(new Error('secret'), { statusCode: 429 }) }
    ])('WHEN it has $name THEN the text is hidden', ({ error }) => {
      const answer = toApiError(error, 'r1');

      expect(answer).toStrictEqual(INTERNAL);
    });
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
