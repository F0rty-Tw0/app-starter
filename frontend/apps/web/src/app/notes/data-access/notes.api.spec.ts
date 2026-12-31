import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { retryReadsInterceptor } from '@app/web-kit';
import { TimeoutError } from 'rxjs';
import type { Observable } from 'rxjs';
import type { Mock } from 'vitest';

import { NOTE_STUB } from '../test/stubs/note.stub.ts';
import { NotesApi } from './notes.api.ts';

const LIST_ADDRESS = '/api/notes';
const NOTE_ADDRESS = `/api/notes/${NOTE_STUB.id}`;
const NOTE_WITHOUT_TIME = { id: NOTE_STUB.id, text: 'Buy milk' };
const BROKEN_LIST = { notes: [NOTE_WITHOUT_TIME] };
const UNAVAILABLE = { status: 503, statusText: 'Service Unavailable' };

describe('FEATURE: notes api', () => {
  let http: HttpTestingController;
  let api: NotesApi;
  let onValue: Mock<(value: unknown) => void>;
  let onError: Mock<(error: unknown) => void>;

  const watch = (answer$: Observable<unknown>): void => {
    answer$.subscribe({ next: onValue, error: onError });
  };

  beforeEach(() => {
    vi.useFakeTimers();
    onValue = vi.fn();
    onError = vi.fn();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([retryReadsInterceptor])), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(NotesApi);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('GIVEN a server that keeps the contract', () => {
    it('WHEN the notes are asked for THEN the list comes back', () => {
      watch(api.getNotes$());
      http.expectOne({ method: 'GET', url: LIST_ADDRESS }).flush({ notes: [NOTE_STUB] });

      expect(onValue).toHaveBeenCalledExactlyOnceWith({ notes: [NOTE_STUB] });
    });

    it('WHEN a note is created THEN its text is sent and the stored note comes back', () => {
      watch(api.createNote$('Buy milk'));
      const request = http.expectOne({ method: 'POST', url: LIST_ADDRESS });

      request.flush(NOTE_STUB, { status: 201, statusText: 'Created' });

      expect([request.request.body, onValue.mock.calls]).toStrictEqual([{ text: 'Buy milk' }, [[NOTE_STUB]]]);
    });

    it('WHEN a note is deleted THEN the empty answer comes back as nothing', () => {
      watch(api.deleteNote$(NOTE_STUB.id));
      http.expectOne({ method: 'DELETE', url: NOTE_ADDRESS }).flush(null, { status: 204, statusText: 'No Content' });

      expect(onValue).toHaveBeenCalledExactlyOnceWith(undefined);
    });
  });

  describe('GIVEN a server that breaks the contract', () => {
    it.each([
      { name: 'a note without a time', body: BROKEN_LIST },
      { name: 'no list', body: {} }
    ])('WHEN the answer to a read has $name THEN the read fails', ({ body }) => {
      watch(api.getNotes$());
      http.expectOne(LIST_ADDRESS).flush(body);

      expect(onError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name: 'ZodError' }));
    });

    it('WHEN the answer to a new note is no note THEN the call fails', () => {
      watch(api.createNote$('Buy milk'));
      http.expectOne(LIST_ADDRESS).flush({ id: 'abc' });

      expect(onError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name: 'ZodError' }));
    });
  });

  describe('GIVEN a server that does not answer', () => {
    it.each([
      { name: 'read', url: LIST_ADDRESS, call: (): Observable<unknown> => api.getNotes$() },
      { name: 'new note', url: LIST_ADDRESS, call: (): Observable<unknown> => api.createNote$('Buy milk') },
      { name: 'delete', url: NOTE_ADDRESS, call: (): Observable<unknown> => api.deleteNote$(NOTE_STUB.id) }
    ])('WHEN 10 seconds pass after a $name THEN it fails and the request is cancelled', ({ url, call }) => {
      watch(call());
      const request = http.expectOne(url);

      vi.advanceTimersByTime(9999);

      const errorsBefore = onError.mock.calls.length;

      vi.advanceTimersByTime(1);

      expect([errorsBefore, onError.mock.lastCall, request.cancelled]).toStrictEqual([0, [expect.any(TimeoutError)], true]);
    });
  });

  describe('GIVEN a server that fails the first two tries and then does not answer', () => {
    it('WHEN 10 seconds pass since the first try THEN the read fails', () => {
      watch(api.getNotes$());
      http.expectOne(LIST_ADDRESS).flush(null, UNAVAILABLE);
      vi.advanceTimersByTime(2000);
      http.expectOne(LIST_ADDRESS).flush(null, UNAVAILABLE);
      vi.advanceTimersByTime(2000);
      http.expectOne(LIST_ADDRESS);

      vi.advanceTimersByTime(6000);

      expect(onError).toHaveBeenCalledExactlyOnceWith(expect.any(TimeoutError));
    });
  });
});
