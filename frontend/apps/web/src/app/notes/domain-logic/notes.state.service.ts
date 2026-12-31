import { Service, inject } from '@angular/core';
import type { Signal } from '@angular/core';

import type { Note } from '@app/shared-common';
import { Store } from '@ngxs/store';

import type { NotesStateModel } from '../common/notes.type.ts';
import {
  NotesAddFailed,
  NotesAddOne,
  NotesAdding,
  NotesDeleteFailed,
  NotesDeleting,
  NotesLoadFailed,
  NotesLoading,
  NotesRemove,
  NotesSet
} from '../data-access/+state/notes.state.action.ts';
import { NotesState } from '../data-access/+state/notes.state.ts';

@Service()
export class NotesStateService {
  private readonly store: Store = inject(Store);

  public get(): Signal<NotesStateModel> {
    return this.store.selectSignal(NotesState.selectState);
  }

  public loading(): void {
    this.store.dispatch(new NotesLoading());
  }

  public set(notes: Note[]): void {
    this.store.dispatch(new NotesSet(notes));
  }

  public loadFailed(): void {
    this.store.dispatch(new NotesLoadFailed());
  }

  public adding(): void {
    this.store.dispatch(new NotesAdding());
  }

  public addOne(note: Note): void {
    this.store.dispatch(new NotesAddOne(note));
  }

  public addFailed(): void {
    this.store.dispatch(new NotesAddFailed());
  }

  public deleting(id: string): void {
    this.store.dispatch(new NotesDeleting(id));
  }

  public remove(id: string): void {
    this.store.dispatch(new NotesRemove(id));
  }

  public deleteFailed(id: string): void {
    this.store.dispatch(new NotesDeleteFailed(id));
  }
}
