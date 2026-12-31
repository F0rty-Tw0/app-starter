import type * as z from 'zod';

import type { newNoteSchema, noteListSchema, noteParamsSchema, noteSchema } from './note.schema.ts';

export type Note = z.infer<typeof noteSchema>;

export type NoteList = z.infer<typeof noteListSchema>;

export type NewNote = z.infer<typeof newNoteSchema>;

export type NoteParams = z.infer<typeof noteParamsSchema>;
