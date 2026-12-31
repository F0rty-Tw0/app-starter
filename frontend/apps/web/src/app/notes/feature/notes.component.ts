import { Component, computed, inject, signal, viewChild } from '@angular/core';
import type { ElementRef, Signal, WritableSignal } from '@angular/core';
import { FormField, FormRoot, form, readonly } from '@angular/forms/signals';
import type { FieldTree, FormOptions, SchemaPathTree, ValidationError } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

import { NOTE_TEXT_LENGTH } from '@app/shared-common';
import { UiNoticeComponent, isFocusFree } from '@app/ui';
import { TranslocoDirective } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';

import type { NotesStateModel } from '../common/notes.type.ts';
import { NotesService } from '../domain-logic/notes.service.ts';
import { NotesStateService } from '../domain-logic/notes.state.service.ts';
import { UiNoteListComponent } from '../ui/note-list.component.ts';
import { findNoteTextProblem } from '../utils/find-note-text-problem.util.ts';
import { ignoreRecordedError } from '../utils/ignore-recorded-error.util.ts';

type TextLimit = {
  readonly max: number;
};

/** The pressed button went off, or never had the focus. A visitor who went on meanwhile is not called back. */
const focusWhenFree = ({ nativeElement }: ElementRef<HTMLElement>): void => {
  const isFree = isFocusFree(nativeElement);

  if (isFree) nativeElement.focus();
};

@Component({
  selector: 'app-notes',
  imports: [
    FormField,
    FormRoot,
    MatButton,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    TranslocoDirective,
    UiNoteListComponent,
    UiNoticeComponent
  ],
  providers: [NotesService],
  templateUrl: './notes.component.html',
  styleUrl: './notes.component.scss'
})
export class NotesComponent {
  private readonly notesService: NotesService = inject(NotesService);
  private readonly listHeading: Signal<ElementRef<HTMLElement>> = viewChild.required<ElementRef<HTMLElement>>('listHeading');
  private readonly field: Signal<ElementRef<HTMLInputElement>> = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly text: WritableSignal<string> = signal('');
  private readonly focusHeading = (): void => focusWhenFree(this.listHeading());

  protected readonly page: Signal<NotesStateModel> = inject(NotesStateService).get();
  protected readonly textLimit: TextLimit = { max: NOTE_TEXT_LENGTH };
  protected readonly isAddOff: Signal<boolean> = computed(() => this.page().list !== 'ready' || this.page().isSaving);
  protected readonly newNote: FieldTree<string> = this.createForm();

  public constructor() {
    void this.load();
  }

  protected tryAgain(): void {
    // A second click can come before the button is gone.
    if (this.page().list === 'failed') void this.load().then(this.focusHeading);
  }

  protected delete(id: string): void {
    const deletion = firstValueFrom(this.notesService.deleteNote$(id));

    void deletion.catch(ignoreRecordedError).then(this.focusHeading);
  }

  private createForm(): FieldTree<string> {
    // The field is cleared once the note is saved, so nothing can be typed until then.
    const lockWhileSaving = (field: SchemaPathTree<string>): void => readonly(field, { when: () => this.page().isSaving });
    const submission = { action: async (): Promise<ValidationError | undefined> => this.add() };
    const options: FormOptions<string> = { submission };

    return form(this.text, lockWhileSaving, options);
  }

  private async load(): Promise<void> {
    const loading = firstValueFrom(this.notesService.loadNotes$());

    await loading.catch(ignoreRecordedError);
  }

  /** The error that comes back stays at the field until its text changes. */
  private async add(): Promise<ValidationError | undefined> {
    const text = this.text().trim();
    const problem = findNoteTextProblem(text);

    if (problem) {
      const error: ValidationError = { kind: 'noteText', message: problem };

      return error;
    }

    const addition = firstValueFrom(this.notesService.addNote$(text));
    const startNextNote = (): void => {
      this.newNote().reset('');
      focusWhenFree(this.field());
    };
    const returnToField = (): void => focusWhenFree(this.field());

    await addition.then(startNextNote, returnToField);

    return undefined;
  }
}
