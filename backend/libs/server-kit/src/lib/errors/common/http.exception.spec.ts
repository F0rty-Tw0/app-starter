import { BadRequestException } from './bad-request.exception.ts';
import { ConflictException } from './conflict.exception.ts';
import { ForbiddenException } from './forbidden.exception.ts';
import { HttpException } from './http.exception.ts';
import { NotFoundException } from './not-found.exception.ts';
import { UnauthorizedException } from './unauthorized.exception.ts';

describe('FEATURE: HTTP exceptions', () => {
  describe('GIVEN a status, a code and a text', () => {
    it('WHEN the exception is made THEN it carries all three', () => {
      const exception = new HttpException(410, 'GONE', 'Note is gone');

      expect(exception).toMatchObject({ statusCode: 410, code: 'GONE', message: 'Note is gone' });
    });
  });

  describe('GIVEN an exception for one status', () => {
    it.each([
      { exception: new BadRequestException('Text'), statusCode: 400, code: 'BAD_REQUEST', name: 'BadRequestException' },
      { exception: new UnauthorizedException('Text'), statusCode: 401, code: 'UNAUTHORIZED', name: 'UnauthorizedException' },
      { exception: new ForbiddenException('Text'), statusCode: 403, code: 'FORBIDDEN', name: 'ForbiddenException' },
      { exception: new NotFoundException('Text'), statusCode: 404, code: 'NOT_FOUND', name: 'NotFoundException' },
      { exception: new ConflictException('Text'), statusCode: 409, code: 'CONFLICT', name: 'ConflictException' }
    ])('WHEN $name is made THEN it is an HttpException with status $statusCode', ({ exception, statusCode, code, name }) => {
      expect(exception).toBeInstanceOf(HttpException);
      expect(exception).toMatchObject({ statusCode, code, name, message: 'Text' });
    });
  });
});
