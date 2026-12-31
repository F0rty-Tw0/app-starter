import { HttpException } from '@app/server-kit';

import { toWebFileError } from './web-file-error.util.ts';

describe('FEATURE: web file error', () => {
  describe('GIVEN an error with a status', () => {
    it.each([
      { statusCode: 412, code: 'PRECONDITION_FAILED' },
      { statusCode: 416, code: 'RANGE_NOT_SATISFIABLE' }
    ])('WHEN the status is $statusCode THEN it becomes an HttpException', ({ statusCode, code }) => {
      const error = Object.assign(new Error('Text of the plugin'), { statusCode });

      const webFileError = toWebFileError(error);

      expect(webFileError).toBeInstanceOf(HttpException);
      expect(webFileError).toMatchObject({ statusCode, code });
    });

    it('WHEN the status is another one THEN the error stays the same', () => {
      const error = Object.assign(new Error('Text of the plugin'), { statusCode: 403 });

      const webFileError = toWebFileError(error);

      expect(webFileError).toBe(error);
    });
  });

  describe('GIVEN an error without a status', () => {
    it('WHEN it is passed on THEN it stays the same', () => {
      const error = new Error('Disk is gone');

      const webFileError = toWebFileError(error);

      expect(webFileError).toBe(error);
    });
  });
});
