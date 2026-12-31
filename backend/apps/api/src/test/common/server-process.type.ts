import type { ChildProcess } from 'node:child_process';

export type ServerProcess = {
  readonly child: ChildProcess;
  /** What stood on stdout until now. */
  readonly output: () => string;
  /** `null` when a signal ended the process. */
  readonly exitCode: Promise<number | null>;
};
