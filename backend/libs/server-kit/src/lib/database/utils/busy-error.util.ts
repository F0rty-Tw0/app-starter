/** The number of `SQLITE_BUSY`: another connection holds the lock. */
const SQLITE_BUSY = 5;

export const isBusyError = (error: unknown): boolean => {
  return error instanceof Error && 'errcode' in error && error.errcode === SQLITE_BUSY;
};
