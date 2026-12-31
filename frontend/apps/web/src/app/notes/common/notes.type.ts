import type { Note } from '@app/shared-common';

type NoteListStatus = 'loading' | 'ready' | 'failed';

/** Translation keys, so that a message on the page follows a change of the language. */
type NotesActionError = 'notes.addFailed' | 'notes.deleteFailed';

export type NoteTextProblem = 'notes.field.empty' | 'notes.field.tooLong';

export type NotesStateModel = {
  readonly list: NoteListStatus;
  /** Newest first. */
  readonly notes: Note[];
  readonly isSaving: boolean;
  readonly deletingIds: string[];
  /** The last failed add or delete, until the next one starts. */
  readonly actionError: NotesActionError | null;
};
