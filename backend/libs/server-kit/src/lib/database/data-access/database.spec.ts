import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

import { lockDatabase } from '../test/utils/lock-database.spec.util.ts';
import { openDatabase } from './database.ts';

const MAKE_CARS = 'CREATE TABLE cars (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT';
const ADD_SAAB = "INSERT INTO cars (name) VALUES ('Saab')";
const ADD_VOLVO = "INSERT INTO cars (name) VALUES ('Volvo')";
const BROKEN_STEP = `${ADD_VOLVO}; INSERT INTO boats (name) VALUES ('Ran')`;

const MAKE_WHEELS = `
  CREATE TABLE wheels (id INTEGER PRIMARY KEY, car_id INTEGER NOT NULL REFERENCES cars (id) ON DELETE CASCADE) STRICT;
  CREATE TABLE trips (id INTEGER PRIMARY KEY, car_id INTEGER REFERENCES cars (id) ON DELETE SET NULL) STRICT;
  INSERT INTO wheels (car_id) VALUES (1), (1);
  INSERT INTO trips (car_id) VALUES (1)`;

const REBUILD_CARS = `
  CREATE TABLE new_cars (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE) STRICT;
  INSERT INTO new_cars SELECT id, name FROM cars;
  DROP TABLE cars;
  ALTER TABLE new_cars RENAME TO cars`;

const ADD_LOOSE_WHEEL = 'INSERT INTO wheels (car_id) VALUES (7)';

const carNames = (database: DatabaseSync): unknown[] => {
  const rows = database.prepare('SELECT name FROM cars ORDER BY id').all();

  return rows.map((row) => row['name']);
};

const linkedCars = (database: DatabaseSync, table: string): unknown[] => {
  const rows = database.prepare(`SELECT car_id FROM ${table}`).all();

  return rows.map((row) => row['car_id']);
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

  describe('GIVEN tables that link to another table', () => {
    const steps = [MAKE_CARS, ADD_SAAB, MAKE_WHEELS];

    it('WHEN a step rebuilds the other table THEN the rows that link to it stay as they are', () => {
      using database = openDatabase({ path, steps: [...steps, REBUILD_CARS] });

      expect(linkedCars(database, 'wheels')).toStrictEqual([1, 1]);
      expect(linkedCars(database, 'trips')).toStrictEqual([1]);
    });

    it('WHEN the steps have run THEN a link to a missing row is refused', () => {
      using database = openDatabase({ path, steps: [...steps, REBUILD_CARS] });

      const addWheel = (): void => database.exec(ADD_LOOSE_WHEEL);

      expect(addWheel).toThrow('FOREIGN KEY constraint failed');
    });

    it('WHEN a step leaves a link to a missing row THEN the error names the table and nothing of the step stays', () => {
      const openBroken = (): unknown => openDatabase({ path, steps: [...steps, ADD_LOOSE_WHEEL] });
      const cause = new Error('A row of wheels links to a missing row of cars');

      expect(openBroken).toThrow(new Error('Schema step 4 failed', { cause }));

      using database = openDatabase({ path, steps });

      expect(linkedCars(database, 'wheels')).toStrictEqual([1, 1]);
      expect(readPragma(database, 'user_version')).toBe(3);
    });
  });

  describe('GIVEN another process that holds the write lock for a moment', () => {
    beforeEach(() => {
      const database = openDatabase({ path, steps: [] });

      database.close();
    });

    it('WHEN a row is written THEN the write waits for the lock', async () => {
      using database = openDatabase({ path, steps: [MAKE_CARS] });

      await lockDatabase(path, ADD_SAAB);

      database.exec(ADD_VOLVO);

      expect(carNames(database)).toStrictEqual(['Saab', 'Volvo']);
    });

    it('WHEN the other process has just made the file THEN opening it waits for the lock', async () => {
      const newPath = join(folder, 'new.db');

      await lockDatabase(newPath, MAKE_CARS);

      using database = openDatabase({ path: newPath, steps: [] });

      expect(readPragma(database, 'journal_mode')).toBe('wal');
    });

    it('WHEN the other process runs the same step THEN it does not run twice', async () => {
      await lockDatabase(path, `${MAKE_CARS}; ${ADD_SAAB}; PRAGMA user_version = 1`);

      using database = openDatabase({ path, steps: [`${MAKE_CARS}; ${ADD_SAAB}`] });

      expect(carNames(database)).toStrictEqual(['Saab']);
    });
  });

  describe('GIVEN a file that is no database', () => {
    it('WHEN it is opened THEN it throws', () => {
      const textPath = join(folder, 'text.db');

      writeFileSync(textPath, 'This is a text and no database. '.repeat(100));
      const openText = (): unknown => openDatabase({ path: textPath, steps: [] });

      expect(openText).toThrow('file is not a database');
    });
  });

  describe('GIVEN a file that may only be read', () => {
    // The user `root` may write it all the same.
    it.skipIf(process.getuid?.() === 0)('WHEN it is opened THEN the error comes at once, without the wait for a lock', () => {
      const lockedPath = join(folder, 'locked.db');
      const startedAt = performance.now();

      writeFileSync(lockedPath, '');
      chmodSync(lockedPath, 0o444);
      const openLocked = (): unknown => openDatabase({ path: lockedPath, steps: [] });

      expect(openLocked).toThrow('attempt to write a readonly database');
      expect(performance.now() - startedAt).toBeLessThan(1000);
    });
  });

  describe('GIVEN the path :memory:', () => {
    it('WHEN the database is opened THEN the steps have run', () => {
      using database = openDatabase({ path: ':memory:', steps: [MAKE_CARS, ADD_SAAB] });

      expect(carNames(database)).toStrictEqual(['Saab']);
    });
  });
});
