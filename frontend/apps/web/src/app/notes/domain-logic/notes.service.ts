import { HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, Service, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { BrowserLogger } from '@app/monitoring';
import type { Note, NoteList } from '@app/shared-common';
import { catchError, defer, of, share, tap, throwError } from 'rxjs';
import type { Observable } from 'rxjs';

import { NotesApi } from '../data-access/notes.api.ts';
import { NotesStateService } from './notes.state.service.ts';

const NOT_FOUND = 404;

const acceptMissingNote$ = (error: unknown): Observable<void> => {
  const isMissing = error instanceof HttpErrorResponse && error.status === NOT_FOUND;

  if (isMissing) return of(undefined);

  return throwError(() => error);
};

/**
 * One visit of the notes page: the page provides it, so it goes when the page goes. From then on no answer reaches the
 * state, which the next visit may use already. Every error is in the state before the caller gets it.
 */
@Service({ autoProvided: false })
export class NotesService {
  private readonly api: NotesApi = inject(NotesApi);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly logger: BrowserLogger = inject(BrowserLogger);
  private readonly state: NotesStateService = inject(NotesStateService);

  public loadNotes$(): Observable<NoteList> {
    const start$ = (): Observable<NoteList> => {
      this.state.loading();

      return this.api.getNotes$();
    };
    const next = ({ notes }: NoteList): void => this.state.set(notes);
    const error = (problem: unknown): void => {
      this.state.loadFailed();
      this.logger.handledError(problem);
    };

    return defer(start$).pipe(takeUntilDestroyed(this.destroyRef), tap({ next, error }));
  }

  public addNote$(text: string): Observable<Note> {
    const start$ = (): Observable<Note> => {
      this.state.adding();

      return this.api.createNote$(text);
    };
    const next = (note: Note): void => this.state.addOne(note);
    const error = (problem: unknown): void => {
      this.state.addFailed();
      this.logger.handledError(problem);
    };

    return this.finishWithoutPage$(defer(start$)).pipe(tap({ next, error }));
  }

  /** A note that is gone already counts as deleted. */
  public deleteNote$(id: string): Observable<void> {
    const start$ = (): Observable<void> => {
      this.state.deleting(id);

      return this.api.deleteNote$(id);
    };
    const next = (): void => this.state.remove(id);
    const error = (problem: unknown): void => {
      this.state.deleteFailed(id);
      this.logger.handledError(problem);
    };

    return this.finishWithoutPage$(defer(start$)).pipe(catchError(acceptMissingNote$), tap({ next, error }));
  }

  /** Leaving the page drops the answer to a write, but does not cancel the request, so what the visitor did is not lost. */
  private finishWithoutPage$<TAnswer>(request$: Observable<TAnswer>): Observable<TAnswer> {
    return request$.pipe(share({ resetOnRefCountZero: false }), takeUntilDestroyed(this.destroyRef));
  }
}
