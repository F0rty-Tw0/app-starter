import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

import type { NewNote, Note, NoteList } from '@app/shared-common';

import { deleteNote, findNotes, insertNote } from '../data-access/notes.db.ts';

/** Newest first. */
export const listNotes = (database: DatabaseSync): NoteList => findNotes(database);

export const addNote = (database: DatabaseSync, { text }: NewNote): Note => {
  const createdAt = new Date().toISOString();
  const note: Note = { id: randomUUID(), text, createdAt };

  insertNote(database, note);

  return note;
};

/** Tells whether there was such a note. */
export const removeNote = (database: DatabaseSync, id: string): boolean => {
  const deletedCount = deleteNote(database, id);

  return deletedCount > 0;
};
