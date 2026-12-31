import type { ErrorFields, LogFields } from '../../logger/common/logger.type.ts';

type Operation = {
  readonly name: string;
  readonly durationMs: number;
  readonly isOk: boolean;
};

export type Outcome = 'success' | 'client_error' | 'server_error' | 'aborted';

export type WideEventLevel = 'info' | 'warn' | 'error';

export type WideEventDraft = {
  readonly startedAt: number;
  readonly addedFields: Map<string, unknown>;
  readonly operations: Operation[];
  error?: ErrorFields;
};

export type WideEventOptions = {
  readonly version?: string | undefined;
};

export type RequestFacts = {
  readonly method: string;
  readonly url: string;
  readonly route: string | undefined;
  readonly userAgent: string | undefined;
  readonly version: string | undefined;
  /** Absent when the connection closed before the answer. */
  readonly statusCode: number | undefined;
};

export type WideEventResult = {
  readonly durationMs: number;
  readonly outcome: Outcome;
};

export type WideEvent = LogFields & WideEventResult;
