import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { isBusyError } from '../utils/busy-error.util.ts';

type DatabaseOptions = {
  /** A file, or `:memory:`. */
  readonly path: string;
  /** SQL texts in the order they run. Each runs once per file, so add new ones at the end and never change an old one. */
  readonly steps: string[];
};

/** How long a call waits while another connection writes. */
const BUSY_TIMEOUT_MS = 5000;

const RETRY_AFTER_MS = 20;

/**
 * Foreign keys are off until the steps have run. A step changes most tables by making a new one and dropping the old one,
 * and with foreign keys on, the drop also deletes or changes the rows that link to it. SQLite ignores the switch inside a step.
 */
const CONNECTION_OPTIONS = { enableForeignKeyConstraints: false, timeout: BUSY_TIMEOUT_MS };

const readVersion = (database: DatabaseSync): number => {
  const row = database.prepare('PRAGMA user_version').get();

  return Number(row?.['user_version']);
};

const sleep = (durationMs: number): void => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, durationMs);
};

/** SQLite does not use the busy timeout for this switch, so two servers that start together on a new file would fail. */
const useWriteAheadLog = (database: DatabaseSync): void => {
  const startedAt = performance.now();
  const deadline = startedAt + BUSY_TIMEOUT_MS;

  for (;;) {
    try {
      database.exec('PRAGMA journal_mode = WAL');

      return;
    } catch (error) {
      const isBusy = isBusyError(error);
      const now = performance.now();

      if (!isBusy || now > deadline) throw error;

      sleep(RETRY_AFTER_MS);
    }
  }
};

const refuseBrokenLinks = (database: DatabaseSync): void => {
  const broken = database.prepare('PRAGMA foreign_key_check').get();

  if (broken !== undefined) {
    throw new Error(`A row of ${String(broken['table'])} links to a missing row of ${String(broken['parent'])}`);
  }
};

const runStep = (database: DatabaseSync, step: string, version: number): void => {
  database.exec(step);
  refuseBrokenLinks(database);
  database.exec(`PRAGMA user_version = ${version}`);
};

/** Asks for the version again inside the transaction, because another process can have run the step in the meantime. */
const runStepOnce = (database: DatabaseSync, step: string, version: number): void => {
  try {
    database.exec('BEGIN IMMEDIATE');
    const currentVersion = readVersion(database);

    if (currentVersion < version) runStep(database, step, version);

    database.exec('COMMIT');
  } catch (cause) {
    if (database.isTransaction) database.exec('ROLLBACK');

    throw new Error(`Schema step ${version} failed`, { cause });
  }
};

const prepareDatabase = (database: DatabaseSync, steps: string[]): void => {
  const version = readVersion(database);

  if (version > steps.length) {
    throw new Error(`The database has ${version} schema steps, but this version of the app knows only ${steps.length}`);
  }

  useWriteAheadLog(database);

  for (const [index, step] of steps.entries()) {
    if (index >= version) runStepOnce(database, step, index + 1);
  }

  database.exec('PRAGMA foreign_keys = ON');
};

/** Opens the database, makes its folder when it is missing, and runs the schema steps that the file does not have yet. */
export const openDatabase = ({ path, steps }: DatabaseOptions): DatabaseSync => {
  const isFile = path !== ':memory:';

  if (isFile) mkdirSync(dirname(path), { recursive: true });

  const database = new DatabaseSync(path, CONNECTION_OPTIONS);

  try {
    prepareDatabase(database, steps);
  } catch (error) {
    database.close();

    throw error;
  }

  return database;
};
