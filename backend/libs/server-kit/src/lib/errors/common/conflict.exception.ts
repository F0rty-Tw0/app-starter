import { HttpException } from './http.exception.ts';

export class ConflictException extends HttpException {
  public constructor(message: string) {
    super(409, 'CONFLICT', message);
  }
}
