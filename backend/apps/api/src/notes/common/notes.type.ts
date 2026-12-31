import type { DatabaseSync } from 'node:sqlite';

import type { NewNote, NoteParams } from '@app/shared-common';

export type NotesRoutesOptions = {
  readonly database: DatabaseSync;
};

export type NewNoteRoute = {
  readonly Body: NewNote;
};

export type NoteRoute = {
  readonly Params: NoteParams;
};
