import { HttpException } from './http.exception.ts';

describe('FEATURE: HTTP exception', () => {
  describe('GIVEN a status, a code and a text', () => {
    it('WHEN the exception is made THEN it carries all three', () => {
      const exception = new HttpException(404, 'NOT_FOUND', 'Note not found');

      expect(exception).toMatchObject({ statusCode: 404, code: 'NOT_FOUND', message: 'Note not found' });
    });
  });
});
