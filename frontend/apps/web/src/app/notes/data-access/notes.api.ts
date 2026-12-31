import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';

import { API_PREFIX, API_ROUTES, noteListSchema, noteSchema } from '@app/shared-common';
import type { NewNote, Note, NoteList } from '@app/shared-common';
import { map, timeout } from 'rxjs';
import type { Observable } from 'rxjs';

const NOTES_ADDRESS = `${API_PREFIX}${API_ROUTES.notes}`;

// For a whole call. The `timeout` option of HttpClient would start again with each try of the retry interceptor.
const CALL_LIMIT_MS = 10_000;

@Service()
export class NotesApi {
  private readonly httpClient: HttpClient = inject(HttpClient);

  public getNotes$(): Observable<NoteList> {
    const answer$ = this.httpClient.get<unknown>(NOTES_ADDRESS);

    return answer$.pipe(
      timeout(CALL_LIMIT_MS),
      map((answer) => noteListSchema.parse(answer))
    );
  }

  public createNote$(text: string): Observable<Note> {
    const newNote: NewNote = { text };
    const answer$ = this.httpClient.post<unknown>(NOTES_ADDRESS, newNote);

    return answer$.pipe(
      timeout(CALL_LIMIT_MS),
      map((answer) => noteSchema.parse(answer))
    );
  }

  public deleteNote$(id: string): Observable<void> {
    const answer$ = this.httpClient.delete<unknown>(`${NOTES_ADDRESS}/${id}`);

    return answer$.pipe(
      timeout(CALL_LIMIT_MS),
      map(() => undefined)
    );
  }
}
