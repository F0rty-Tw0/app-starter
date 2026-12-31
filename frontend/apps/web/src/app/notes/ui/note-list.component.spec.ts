import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';

import type { Note } from '@app/shared-common';

import { NOTE_STUB } from '../test/stubs/note.stub.ts';
import { UiNoteListComponent } from './note-list.component.ts';

const OTHER_NOTE: Note = { ...NOTE_STUB, id: '5f3c5a5e-0d2f-4b52-8f0e-9a3f7a1f6b22', text: 'Call Anna' };

const isOff = async (button: MatButtonHarness): Promise<boolean> => button.isDisabled();

describe('FEATURE: note list', () => {
  describe('GIVEN two notes, the first being deleted', () => {
    let fixture: ComponentFixture<UiNoteListComponent>;
    let buttons: MatButtonHarness[];

    beforeEach(async () => {
      fixture = TestBed.createComponent(UiNoteListComponent);
      fixture.componentRef.setInput('notes', [NOTE_STUB, OTHER_NOTE]);
      fixture.componentRef.setInput('deletingIds', [NOTE_STUB.id]);
      fixture.componentRef.setInput('deleteLabel', 'Delete');
      buttons = await TestbedHarnessEnvironment.loader(fixture).getAllHarnesses(MatButtonHarness);
    });

    it('WHEN it shows THEN only the button of the first note is off', async () => {
      expect(await Promise.all(buttons.map(isOff))).toStrictEqual([true, false]);
    });

    it('WHEN the second button is pressed THEN the id of the second note comes out', async () => {
      const onDelete = vi.fn<(id: string) => void>();

      fixture.componentInstance.deletePressed.subscribe(onDelete);

      await buttons[1]?.click();

      expect(onDelete).toHaveBeenCalledExactlyOnceWith(OTHER_NOTE.id);
    });
  });
});
