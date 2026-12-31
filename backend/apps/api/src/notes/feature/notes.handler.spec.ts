import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { text as readAll } from 'node:stream/consumers';

import { newNoteSchema, noteListSchema, noteSchema } from '@app/shared-common';
import type { Note } from '@app/shared-common';
import type { FastifyInstance } from 'fastify';

import { buildApp } from '../../shell/build-app.ts';
import type { LogCapture } from '../../test/common/log-capture.type.ts';
import { captureLogs } from '../../test/utils/log-capture.spec.util.ts';

const UNKNOWN_ID = '0b0f5a52-6f0e-4d5e-9d57-0d3c1c6f3a11';

const NEW_NOTE = '{"text":"Buy milk"}';

const HALF_REQUEST_LINES = [
  'POST /api/notes HTTP/1.1',
  'host: test',
  'content-type: application/json',
  `content-length: ${NEW_NOTE.length}`,
  '',
  NEW_NOTE.slice(0, 5)
];

const HALF_REQUEST = HALF_REQUEST_LINES.join('\r\n');

const ANY_NUMBER: unknown = expect.any(Number);

const addNote = async (app: FastifyInstance, text: string): Promise<Note> => {
  const body = newNoteSchema.parse({ text });
  const response = await app.inject({ method: 'POST', url: '/api/notes', body });

  return noteSchema.parse(response.json());
};

const readTexts = async (app: FastifyInstance): Promise<string[]> => {
  const response = await app.inject('/api/notes');
  const { notes } = noteListSchema.parse(response.json());

  return notes.map((note) => note.text);
};

describe('FEATURE: notes routes', () => {
  let logs: LogCapture;
  let app: FastifyInstance;

  beforeEach(async () => {
    logs = captureLogs();
    app = await buildApp({ logger: logs.logger, databasePath: ':memory:' });
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GIVEN no notes', () => {
    it('WHEN the list is asked for THEN it is empty', async () => {
      const response = await app.inject('/api/notes');

      expect(response.statusCode).toBe(200);
      expect(response.json()).toStrictEqual({ notes: [] });
    });

    it('WHEN a note is added THEN it answers 201 with the trimmed note', async () => {
      const body = { text: '  Buy milk ' };

      const response = await app.inject({ method: 'POST', url: '/api/notes', body });

      const note = noteSchema.parse(response.json());

      expect(response.statusCode).toBe(201);
      expect(note.text).toBe('Buy milk');
    });

    it('WHEN a note is added THEN the line of the request has its id and the timed database call', async () => {
      const note = await addNote(app, 'Buy milk');

      const operations = [{ name: 'notes.add', durationMs: ANY_NUMBER, isOk: true }];

      expect(logs.lines()).toMatchObject([{ statusCode: 201, noteId: note.id, operations }]);
    });

    it.each([{ text: '   ' }, { text: 'a'.repeat(201) }, { text: 7 }, {}])(
      'WHEN the wrong note %j is added THEN it answers 400 and names the field',
      async (body) => {
        const response = await app.inject({ method: 'POST', url: '/api/notes', body });

        const message: unknown = expect.stringContaining('text');

        expect(response.json()).toMatchObject({ statusCode: 400, code: 'INVALID_INPUT', message });
      }
    );

    it('WHEN an unknown note is deleted THEN it answers 404', async () => {
      const response = await app.inject({ method: 'DELETE', url: `/api/notes/${UNKNOWN_ID}` });

      expect(response.json()).toMatchObject({ statusCode: 404, code: 'NOT_FOUND', message: 'Note not found' });
    });

    it('WHEN an unknown note is deleted THEN the line of the request has its id and the timed database call', async () => {
      await app.inject({ method: 'DELETE', url: `/api/notes/${UNKNOWN_ID}` });

      const operations = [{ name: 'notes.remove', isOk: true }];

      expect(logs.lines()).toMatchObject([{ statusCode: 404, noteId: UNKNOWN_ID, operations }]);
    });

    it('WHEN a note is deleted by something that is no id THEN it answers 400 and names the field', async () => {
      const response = await app.inject({ method: 'DELETE', url: '/api/notes/seven' });

      const message: unknown = expect.stringContaining('id');

      expect(response.json()).toMatchObject({ statusCode: 400, code: 'INVALID_INPUT', message });
    });
  });

  describe('GIVEN three notes', () => {
    let second: Note;

    beforeEach(async () => {
      await addNote(app, 'first');
      second = await addNote(app, 'second');
      await addNote(app, 'third');
    });

    it('WHEN the list is asked for THEN the newest is first', async () => {
      const texts = await readTexts(app);

      expect(texts).toStrictEqual(['third', 'second', 'first']);
    });

    it('WHEN one is deleted THEN it answers 204 and only the others stay', async () => {
      const response = await app.inject({ method: 'DELETE', url: `/api/notes/${second.id}` });

      const texts = await readTexts(app);

      expect(response.statusCode).toBe(204);
      expect(response.body).toBe('');
      expect(texts).toStrictEqual(['third', 'first']);
    });
  });

  describe('GIVEN a database file', () => {
    let directory: string;

    beforeEach(async () => {
      directory = await mkdtemp(join(tmpdir(), 'notes-'));
    });

    afterEach(async () => {
      await rm(directory, { recursive: true });
    });

    it('WHEN the server starts again THEN the notes are still there', async () => {
      const databasePath = join(directory, 'new-folder/app.db');
      const before = await buildApp({ logger: false, databasePath });

      await addNote(before, 'Buy milk');
      await before.close();
      const after = await buildApp({ logger: false, databasePath });
      const texts = await readTexts(after);

      await after.close();

      expect(texts).toStrictEqual(['Buy milk']);
    });
  });

  describe('GIVEN a request whose body is still on its way', () => {
    it('WHEN the app stops THEN the request is saved and answered, its connection ends, and the app closes', async () => {
      const server = await buildApp({ logger: false, databasePath: ':memory:' });
      const url = new URL(await server.listen({ host: '127.0.0.1', port: 0 }));
      const socket = connect(Number(url.port), url.hostname);
      const arrived = once(server.server, 'request');

      socket.write(HALF_REQUEST);
      await arrived;
      const closed = server.close();

      socket.write(NEW_NOTE.slice(5));
      const answer = await readAll(socket);

      await closed;

      expect(answer).toContain('HTTP/1.1 201 Created');
      expect(answer).toContain('connection: close');
      expect(answer).toContain('"text":"Buy milk"');
    });
  });
});
