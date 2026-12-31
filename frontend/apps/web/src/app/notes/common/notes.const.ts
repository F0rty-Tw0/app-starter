import type { NotesStateModel } from './notes.type.ts';

export const NOTES_STATE_INITIAL: NotesStateModel = {
  list: 'loading',
  notes: [],
  isSaving: false,
  deletingIds: [],
  actionError: null
};
