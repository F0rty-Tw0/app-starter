import { StateToken } from '@ngxs/store';

import type { NotesStateModel } from '../../common/notes.type.ts';

export const NOTES_STATE_TOKEN: StateToken<NotesStateModel> = new StateToken<NotesStateModel>('notes');
