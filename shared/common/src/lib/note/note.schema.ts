// Not `import { z }`: with that form the web bundle keeps every language of zod.
import * as z from 'zod';

import { NOTE_TEXT_LENGTH } from './note.const.ts';

const id = z.uuid();
const text = z.string().min(1).max(NOTE_TEXT_LENGTH);
const trimmedText = z.string().trim().min(1).max(NOTE_TEXT_LENGTH);
const createdAt = z.iso.datetime();

export const noteSchema = z.object({ id, text, createdAt });

const notes = z.array(noteSchema);

export const noteListSchema = z.object({ notes });

export const newNoteSchema = z.object({ text: trimmedText });

export const noteParamsSchema = z.object({ id });
