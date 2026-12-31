import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

import { openDatabase } from './database.ts';

const MAKE_CARS = 'CREATE TABLE cars (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT';
const ADD_SAAB = "INSERT INTO cars (name) VALUES ('Saab')";
const ADD_VOLVO = "INSERT INTO cars (name) VALUES ('Volvo')";
const BROKEN_STEP = `${ADD_VOLVO}; INSERT INTO boats (name) VALUES ('Ran')`;

const carNames = (database: DatabaseSync): unknown[] => {
  const rows = database.prepare('SELECT name FROM cars ORDER BY id').all();

  return rows.map((row) => row['name']);
};

const readPragma = (database: DatabaseSync, name: string): unknown => {
  const row = database.prepare(`PRAGMA ${name}`).get();

  return row?.[name];
};

describe('FEATURE: open database', () => {
  let folder: string;
  let path: string;

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'server-kit-'));
    path = join(folder, 'data', 'deep', 'app.db');
  });

  afterEach(() => {
    rmSync(folder, { recursive: true });
  });

  describe('GIVEN a path in a folder that does not exist', () => {
    it('WHEN the database is opened THEN the steps have run in order and are counted', () => {
      using database = openDatabase({ path, steps: [MAKE_CARS, ADD_SAAB, ADD_VOLVO] });

      const names = carNames(database);

      expect(names).toStrictEqual(['Saab', 'Volvo']);
      expect(readPragma(database, 'user_version')).toBe(3);
    });

    it('WHEN the database is opened THEN foreign keys and the write-ahead log are on', () => {
      using database = openDatabase({ path, steps: [] });

      expect(readPragma(database, 'foreign_keys')).toBe(1);
      expect(readPragma(database, 'journal_mode')).toBe('wal');
    });

    it('WHEN there are no steps THEN the database still opens', () => {
      using database = openDatabase({ path, steps: [] });

      expect(readPragma(database, 'user_version')).toBe(0);
    });
  });

  describe('GIVEN a file in which two steps have run', () => {
    beforeEach(() => {
      const database = openDatabase({ path, steps: [MAKE_CARS, ADD_SAAB] });

      database.close();
    });

    it('WHEN it is opened with the same steps THEN none runs again', () => {
      using database = openDatabase({ path, steps: [MAKE_CARS, ADD_SAAB] });

      expect(carNames(database)).toStrictEqual(['Saab']);
    });

    it('WHEN it is opened with one more step THEN only the new one runs', () => {
      using database = openDatabase({ path, steps: [MAKE_CARS, ADD_SAAB, ADD_VOLVO] });

      expect(carNames(database)).toStrictEqual(['Saab', 'Volvo']);
    });

    it('WHEN a new step fails halfway THEN the error names it and nothing of it stays', () => {
      const openBroken = (): unknown => openDatabase({ path, steps: [MAKE_CARS, ADD_SAAB, BROKEN_STEP] });

      expect(openBroken).toThrow('Schema step 3 failed');

      using database = openDatabase({ path, steps: [MAKE_CARS, ADD_SAAB] });

      expect(carNames(database)).toStrictEqual(['Saab']);
    });

    it('WHEN the code knows fewer steps than the file THEN it does not open', () => {
      const openOld = (): unknown => openDatabase({ path, steps: [MAKE_CARS] });

      expect(openOld).toThrow('The database has 2 schema steps, but this version of the app knows only 1');
    });
  });

  describe('GIVEN the path :memory:', () => {
    it('WHEN the database is opened THEN the steps have run', () => {
      using database = openDatabase({ path: ':memory:', steps: [MAKE_CARS, ADD_SAAB] });

      expect(carNames(database)).toStrictEqual(['Saab']);
    });
  });
});
