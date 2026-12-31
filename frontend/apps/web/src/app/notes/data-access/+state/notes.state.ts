import { Injectable } from '@angular/core';

import { Action, Selector, State } from '@ngxs/store';
import type { StateContext } from '@ngxs/store';

import { NOTES_STATE_INITIAL } from '../../common/notes.const.ts';
import type { NotesStateModel } from '../../common/notes.type.ts';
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
} from './notes.state.action.ts';
import { NOTES_STATE_TOKEN } from './notes.state.token.ts';

const without = (ids: string[], id: string): string[] => ids.filter((other) => other !== id);

@State<NotesStateModel>({ name: NOTES_STATE_TOKEN, defaults: NOTES_STATE_INITIAL })
@Injectable({ providedIn: 'root' })
export class NotesState {
  @Selector()
  public static selectState(state: NotesStateModel): NotesStateModel {
    return state;
  }

  /** Starts over, because the slice outlives the page and can hold an earlier visit. */
  @Action(NotesLoading)
  public loading({ setState }: StateContext<NotesStateModel>): void {
    setState(NOTES_STATE_INITIAL);
  }

  @Action(NotesSet)
  public set({ patchState }: StateContext<NotesStateModel>, { notes }: NotesSet): void {
    patchState({ list: 'ready', notes });
  }

  @Action(NotesLoadFailed)
  public loadFailed({ patchState }: StateContext<NotesStateModel>): void {
    patchState({ list: 'failed' });
  }

  @Action(NotesAdding)
  public adding({ patchState }: StateContext<NotesStateModel>): void {
    patchState({ isSaving: true, actionError: null });
  }

  @Action(NotesAddOne)
  public addOne({ getState, patchState }: StateContext<NotesStateModel>, { note }: NotesAddOne): void {
    const notes = [note, ...getState().notes];

    patchState({ isSaving: false, notes });
  }

  @Action(NotesAddFailed)
  public addFailed({ patchState }: StateContext<NotesStateModel>): void {
    patchState({ isSaving: false, actionError: 'notes.addFailed' });
  }

  @Action(NotesDeleting)
  public deleting({ getState, patchState }: StateContext<NotesStateModel>, { id }: NotesDeleting): void {
    const deletingIds = [...getState().deletingIds, id];

    patchState({ deletingIds, actionError: null });
  }

  @Action(NotesRemove)
  public remove({ getState, patchState }: StateContext<NotesStateModel>, { id }: NotesRemove): void {
    const state = getState();
    const notes = state.notes.filter((note) => note.id !== id);
    const deletingIds = without(state.deletingIds, id);

    patchState({ notes, deletingIds });
  }

  @Action(NotesDeleteFailed)
  public deleteFailed({ getState, patchState }: StateContext<NotesStateModel>, { id }: NotesDeleteFailed): void {
    const deletingIds = without(getState().deletingIds, id);

    patchState({ deletingIds, actionError: 'notes.deleteFailed' });
  }
}
