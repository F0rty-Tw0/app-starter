export class HttpException extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  public constructor(statusCode: number, code: string, message: string) {
    super(message);

    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}
