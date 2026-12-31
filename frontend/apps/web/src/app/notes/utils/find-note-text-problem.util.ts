import { NOTE_TEXT_LENGTH } from '@app/shared-common';

import type { NoteTextProblem } from '../common/notes.type.ts';

/** Says why the server would refuse a trimmed text. */
export const findNoteTextProblem = (text: string): NoteTextProblem | undefined => {
  if (text === '') return 'notes.field.empty';

  return text.length > NOTE_TEXT_LENGTH ? 'notes.field.tooLong' : undefined;
};
