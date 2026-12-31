import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EnvironmentInjector, createEnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { BrowserLogger } from '@app/monitoring';
import { provideStore } from '@ngxs/store';
import type { Observable } from 'rxjs';
import type { Mock } from 'vitest';

import { NOTES_STATE_INITIAL } from '../common/notes.const.ts';
import type { NotesStateModel } from '../common/notes.type.ts';
import { provideNotesState } from '../data-access/+state/notes.state.provider.ts';
import { NOTE_STUB } from '../test/stubs/note.stub.ts';
import { NotesService } from './notes.service.ts';
import { NotesStateService } from './notes.state.service.ts';

const LIST_ADDRESS = '/api/notes';
const NOTE_ADDRESS = `/api/notes/${NOTE_STUB.id}`;
const CREATED = { status: 201, statusText: 'Created' };
const DELETED = { status: 204, statusText: 'No Content' };
const REFUSED = { status: 400, statusText: 'Bad Request' };
const BROKEN_LIST = { notes: 'none' };
const UNREADABLE = { status: 200, statusText: 'OK' };

const loadNotes$ = (service: NotesService): Observable<unknown> => service.loadNotes$();
const addNote$ = (service: NotesService): Observable<unknown> => service.addNote$('Buy milk');
const deleteNote$ = (service: NotesService): Observable<unknown> => service.deleteNote$(NOTE_STUB.id);

describe('FEATURE: notes service', () => {
  let http: HttpTestingController;

  const openPage = (): EnvironmentInjector => createEnvironmentInjector([NotesService], TestBed.inject(EnvironmentInjector));
  const start = (call$: Observable<unknown>): void => {
    call$.subscribe({ error: () => undefined });
  };
  const readState = (): NotesStateModel => TestBed.inject(NotesStateService).get()();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideStore([]), provideNotesState(), provideHttpClient(), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpTestingController);
  });

  describe('GIVEN an open page', () => {
    let logError: Mock<(problem: unknown) => void>;
    let service: NotesService;

    beforeEach(() => {
      logError = vi.spyOn(TestBed.inject(BrowserLogger), 'error').mockReturnValue();
      service = openPage().get(NotesService);
    });

    it.each([
      { name: 'the list', url: LIST_ADDRESS, call$: loadNotes$, body: BROKEN_LIST, options: {} },
      { name: 'the new note', url: LIST_ADDRESS, call$: addNote$, body: {}, options: CREATED }
    ])('WHEN $name breaks the contract THEN the log gets one error', ({ url, call$, body, options }) => {
      start(call$(service));

      http.expectOne(url).flush(body, options);

      expect(logError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name: 'ZodError' }));
    });

    it('WHEN the answer to a delete cannot be read THEN the log gets one error', () => {
      start(deleteNote$(service));

      http.expectOne(NOTE_ADDRESS).error(new ProgressEvent('error'), UNREADABLE);

      expect(logError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name: 'HttpErrorResponse', status: 200 }));
    });

    it.each([
      { name: 'the list', url: LIST_ADDRESS, call$: loadNotes$ },
      { name: 'the new note', url: LIST_ADDRESS, call$: addNote$ },
      { name: 'a delete', url: NOTE_ADDRESS, call$: deleteNote$ }
    ])('WHEN $name is refused THEN the log gets nothing, because the server has a line for it', ({ url, call$ }) => {
      start(call$(service));

      http.expectOne(url).flush(null, REFUSED);

      expect(logError).not.toHaveBeenCalled();
    });
  });

  describe('GIVEN a page that was left before the answer', () => {
    let page: EnvironmentInjector;

    beforeEach(() => {
      page = openPage();
    });

    it('WHEN it was loading THEN the request is cancelled', () => {
      start(page.get(NotesService).loadNotes$());
      const request = http.expectOne(LIST_ADDRESS);

      page.destroy();

      expect(request.cancelled).toBe(true);
    });

    it.each([
      { name: 'a new note is stored', url: LIST_ADDRESS, call$: addNote$, body: NOTE_STUB, options: CREATED },
      { name: 'a new note is refused', url: LIST_ADDRESS, call$: addNote$, body: null, options: REFUSED },
      { name: 'a note is deleted', url: NOTE_ADDRESS, call$: deleteNote$, body: null, options: DELETED },
      { name: 'a delete is refused', url: NOTE_ADDRESS, call$: deleteNote$, body: null, options: REFUSED }
    ])(
      'WHEN $name after the page was opened again THEN the request was not cancelled and the new page stays as it is',
      ({ url, call$, body, options }) => {
        start(call$(page.get(NotesService)));
        const request = http.expectOne(url);

        page.destroy();
        const isCancelled = request.cancelled;

        start(openPage().get(NotesService).loadNotes$());
        request.flush(body, options);

        expect([isCancelled, readState()]).toStrictEqual([false, NOTES_STATE_INITIAL]);
      }
    );
  });
});
