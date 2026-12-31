import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

type DatabaseOptions = {
  /** A file, or `:memory:`. */
  readonly path: string;
  /** SQL texts in the order they run. Each runs once per file, so add new ones at the end and never change an old one. */
  readonly steps: string[];
};

const readVersion = (database: DatabaseSync): number => {
  const row = database.prepare('PRAGMA user_version').get();

  return Number(row?.['user_version']);
};

const runStep = (database: DatabaseSync, step: string, version: number): void => {
  try {
    database.exec('BEGIN IMMEDIATE');
    database.exec(step);
    database.exec(`PRAGMA user_version = ${version}`);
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

  database.exec('PRAGMA foreign_keys = ON');
  database.exec('PRAGMA journal_mode = WAL');

  for (const [index, step] of steps.entries()) {
    if (index >= version) runStep(database, step, index + 1);
  }
};

/** Opens the database, makes its folder when it is missing, and runs the schema steps that the file does not have yet. */
export const openDatabase = ({ path, steps }: DatabaseOptions): DatabaseSync => {
  const isFile = path !== ':memory:';

  if (isFile) mkdirSync(dirname(path), { recursive: true });

  const database = new DatabaseSync(path);

  try {
    prepareDatabase(database, steps);
  } catch (error) {
    database.close();

    throw error;
  }

  return database;
};
