import type { DatabaseSync } from 'node:sqlite';

import { NotFoundException } from '@app/errors';
import { enrichWideEvent, trackOperation } from '@app/logging';
import type { Note, NoteList } from '@app/shared-common';
import type { FastifyReply, FastifyRequest } from 'fastify';

import type { NewNoteRoute, NoteRoute } from '../common/notes.type.ts';
import { addNote, listNotes, removeNote } from '../domain-logic/notes.ts';

export const handleListNotes = (database: DatabaseSync): NoteList => trackOperation('notes.list', () => listNotes(database));

export const handleAddNote = (database: DatabaseSync, request: FastifyRequest<NewNoteRoute>, reply: FastifyReply): Note => {
  const note = trackOperation('notes.add', () => addNote(database, request.body));

  enrichWideEvent({ noteId: note.id });
  reply.code(201);

  return note;
};

export const handleRemoveNote = (database: DatabaseSync, request: FastifyRequest<NoteRoute>, reply: FastifyReply): void => {
  const { id } = request.params;

  enrichWideEvent({ noteId: id });
  const isRemoved = trackOperation('notes.remove', () => removeNote(database, id));

  if (!isRemoved) throw new NotFoundException('Note not found');

  void reply.code(204).send();
};
