import { HttpException } from './http.exception.ts';

export class UnauthorizedException extends HttpException {
  public constructor(message: string) {
    super(401, 'UNAUTHORIZED', message);
  }
}
