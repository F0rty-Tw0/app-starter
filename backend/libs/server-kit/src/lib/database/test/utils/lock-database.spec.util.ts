import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { join } from 'node:path';

const HOLD_LOCK_FILE = join(import.meta.dirname, '../fixtures/hold-lock.mjs');

const HOLD_MS = 300;

/**
 * Another process runs the SQL and holds the write lock for a moment before it commits.
 * It must be a process of its own, because a database call blocks the whole thread.
 */
export const lockDatabase = async (path: string, sql: string): Promise<ChildProcess> => {
  const child = spawn(process.execPath, [HOLD_LOCK_FILE, path, sql, String(HOLD_MS)], { stdio: ['ignore', 'pipe', 'inherit'] });

  await once(child.stdout, 'data');

  return child;
};
