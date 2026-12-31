import { Component, input, output } from '@angular/core';
import type { InputSignal, OutputEmitterRef } from '@angular/core';
import { MatButton } from '@angular/material/button';

import type { Note } from '@app/shared-common';

@Component({
  selector: 'app-note-list',
  imports: [MatButton],
  templateUrl: './note-list.component.html',
  styleUrl: './note-list.component.scss'
})
export class UiNoteListComponent {
  public readonly notes: InputSignal<Note[]> = input.required<Note[]>();
  /** The buttons of these notes are off. */
  public readonly deletingIds: InputSignal<string[]> = input.required<string[]>();
  public readonly deleteLabel: InputSignal<string> = input.required<string>();
  public readonly deletePressed: OutputEmitterRef<string> = output<string>();
}
