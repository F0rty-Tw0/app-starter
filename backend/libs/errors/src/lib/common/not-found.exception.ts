import { HttpException } from './http.exception.ts';

export class NotFoundException extends HttpException {
  public constructor(message: string) {
    super(404, 'NOT_FOUND', message);
  }
}
