/** Each step runs once per database, in this order. Add new steps at the end and never change an old one. */
export const SCHEMA_STEPS: string[] = [
  'CREATE TABLE notes (id TEXT PRIMARY KEY, text TEXT NOT NULL, created_at TEXT NOT NULL) STRICT'
];
