import type { Note } from '@app/shared-common';

export class NotesLoading {
  public static readonly type: string = '[Notes] Loading';
}

export class NotesSet {
  public static readonly type: string = '[Notes] Set';

  public readonly notes: Note[];

  public constructor(notes: Note[]) {
    this.notes = notes;
  }
}

export class NotesLoadFailed {
  public static readonly type: string = '[Notes] Load failed';
}

export class NotesAdding {
  public static readonly type: string = '[Notes] Adding';
}

export class NotesAddOne {
  public static readonly type: string = '[Notes] Add one';

  public readonly note: Note;

  public constructor(note: Note) {
    this.note = note;
  }
}

export class NotesAddFailed {
  public static readonly type: string = '[Notes] Add failed';
}

export class NotesDeleting {
  public static readonly type: string = '[Notes] Deleting';

  public readonly id: string;

  public constructor(id: string) {
    this.id = id;
  }
}

export class NotesRemove {
  public static readonly type: string = '[Notes] Remove';

  public readonly id: string;

  public constructor(id: string) {
    this.id = id;
  }
}

export class NotesDeleteFailed {
  public static readonly type: string = '[Notes] Delete failed';

  public readonly id: string;

  public constructor(id: string) {
    this.id = id;
  }
}
