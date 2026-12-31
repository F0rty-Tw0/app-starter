import { HttpException } from './http.exception.ts';

export class BadRequestException extends HttpException {
  public constructor(message: string) {
    super(400, 'BAD_REQUEST', message);
  }
}
