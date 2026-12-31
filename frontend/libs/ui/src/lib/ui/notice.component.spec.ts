import { TestBed } from '@angular/core/testing';

import { UiNoticeComponent } from './notice.component.ts';

describe('FEATURE: notice', () => {
  describe('GIVEN a notice', () => {
    it('WHEN it gets a message THEN the message shows', async () => {
      const fixture = TestBed.createComponent(UiNoticeComponent);

      fixture.componentRef.setInput('message', 'Saved');
      await fixture.whenStable();

      expect(fixture.nativeElement).toHaveProperty('textContent', 'Saved');
    });
  });
});
