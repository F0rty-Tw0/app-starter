import { TestBed } from '@angular/core/testing';

import type { Note } from '@app/shared-common';
import { provideStore } from '@ngxs/store';

import type { NotesStateModel } from '../common/notes.type.ts';
import { provideNotesState } from '../data-access/+state/notes.state.provider.ts';
import { NOTE_STUB } from '../test/stubs/note.stub.ts';
import { NotesStateService } from './notes.state.service.ts';

const OTHER_NOTE: Note = { ...NOTE_STUB, id: '5f3c5a5e-0d2f-4b52-8f0e-9a3f7a1f6b22', text: 'Call Anna' };

describe('FEATURE: notes state service', () => {
  describe('GIVEN two notes that are both being deleted', () => {
    let state: NotesStateService;

    const read = (): NotesStateModel => state.get()();

    beforeEach(() => {
      TestBed.configureTestingModule({ providers: [provideStore([]), provideNotesState()] });
      state = TestBed.inject(NotesStateService);
      state.set([NOTE_STUB, OTHER_NOTE]);
      state.deleting(NOTE_STUB.id);
      state.deleting(OTHER_NOTE.id);
    });

    it('WHEN the first is gone THEN the second stays marked', () => {
      state.remove(NOTE_STUB.id);

      expect(read()).toMatchObject({ notes: [OTHER_NOTE], deletingIds: [OTHER_NOTE.id] });
    });

    it('WHEN the first delete fails THEN only the second stays marked', () => {
      state.deleteFailed(NOTE_STUB.id);

      expect(read()).toMatchObject({ notes: [NOTE_STUB, OTHER_NOTE], deletingIds: [OTHER_NOTE.id] });
    });

    it('WHEN the next delete starts after an error THEN the error goes away', () => {
      state.deleteFailed(NOTE_STUB.id);

      state.deleting(NOTE_STUB.id);

      expect(read().actionError).toBeNull();
    });

    it('WHEN the page opens again THEN nothing of the earlier visit is left', () => {
      state.adding();
      state.addFailed();

      state.loading();

      expect(read()).toStrictEqual({ list: 'loading', notes: [], isSaving: false, deletingIds: [], actionError: null });
    });
  });
});
