import type { DatabaseSync } from 'node:sqlite';

import { noteListSchema } from '@app/shared-common';
import type { Note, NoteList } from '@app/shared-common';

export const findNotes = (database: DatabaseSync): NoteList => {
  // `rowid` grows with each insertion. The time does not: two notes can have the same one, and a clock can go back.
  const notes = database.prepare('SELECT id, text, created_at AS createdAt FROM notes ORDER BY rowid DESC').all();

  return noteListSchema.parse({ notes });
};

export const insertNote = (database: DatabaseSync, { id, text, createdAt }: Note): void => {
  database.prepare('INSERT INTO notes (id, text, created_at) VALUES (?, ?, ?)').run(id, text, createdAt);
};

export const deleteNote = (database: DatabaseSync, id: string): number => {
  const { changes } = database.prepare('DELETE FROM notes WHERE id = ?').run(id);

  return Number(changes);
};
