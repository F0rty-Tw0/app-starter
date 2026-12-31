import { API_ROUTES, newNoteSchema, noteListSchema, noteParamsSchema, noteSchema } from '@app/shared-common';
import type { FastifyPluginCallbackZod } from 'fastify-type-provider-zod';
import * as z from 'zod';

import { ERROR_ANSWERS } from '../shared/common/error-answers.const.ts';
import type { NotesRoutesOptions } from './common/notes.type.ts';
import { handleAddNote, handleListNotes, handleRemoveNote } from './feature/notes.handler.ts';

const listAnswers = { 200: noteListSchema, ...ERROR_ANSWERS };
const addAnswers = { 201: noteSchema, ...ERROR_ANSWERS };
const removeAnswers = { 204: z.undefined(), ...ERROR_ANSWERS };

const listSchema = { response: listAnswers };
const addSchema = { body: newNoteSchema, response: addAnswers };
const removeSchema = { params: noteParamsSchema, response: removeAnswers };

export const notesRoutes: FastifyPluginCallbackZod<NotesRoutesOptions> = (app, { database }, done) => {
  app.get(API_ROUTES.notes, { schema: listSchema }, () => handleListNotes(database));
  app.post(API_ROUTES.notes, { schema: addSchema }, (request, reply) => handleAddNote(database, request, reply));
  app.delete(`${API_ROUTES.notes}/:id`, { schema: removeSchema }, (request, reply) => handleRemoveNote(database, request, reply));
  done();
};
