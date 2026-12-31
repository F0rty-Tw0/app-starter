export type LogFields = Readonly<Record<string, unknown>>;

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LoggerSettings = {
  readonly level: LogLevel;
  readonly service: string;
};

export type ErrorFields = {
  readonly type: string;
  readonly message: string;
  readonly code?: string | undefined;
  readonly stack?: string | undefined;
};
