import { HttpException } from './http.exception.ts';

export class ForbiddenException extends HttpException {
  public constructor(message: string) {
    super(403, 'FORBIDDEN', message);
  }
}
