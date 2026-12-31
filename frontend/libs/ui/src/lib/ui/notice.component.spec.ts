import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';

import { UiNoticeComponent } from './notice.component.ts';

describe('FEATURE: notice', () => {
  let fixture: ComponentFixture<UiNoticeComponent>;

  const findPage = (): HTMLElement => {
    const page: unknown = fixture.nativeElement;

    if (page instanceof HTMLElement) return page;

    throw new Error('The notice is not on the page');
  };
  const findByRole = (role: string): Element | null => findPage().querySelector(`[role="${role}"]`);
  const findButton = (): HTMLButtonElement | null => findPage().querySelector('button');

  beforeEach(async () => {
    fixture = TestBed.createComponent(UiNoticeComponent);
    fixture.componentRef.setInput('message', 'Saved');
    await fixture.whenStable();
  });

  describe('GIVEN a notice of no kind', () => {
    it('WHEN it shows THEN the message is a status', () => {
      const status = findByRole('status');

      expect(status?.textContent).toBe('Saved');
    });

    it('WHEN it shows THEN it is no alert', () => {
      const alert = findByRole('alert');

      expect(alert).toBeNull();
    });

    it('WHEN it has no action THEN it has no button', () => {
      const button = findButton();

      expect(button).toBeNull();
    });
  });

  describe('GIVEN a notice of the kind error', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('kind', 'error');
      await fixture.whenStable();
    });

    it('WHEN it shows THEN the message is an alert', () => {
      const alert = findByRole('alert');

      expect(alert?.textContent).toBe('Saved');
    });

    it('WHEN it shows THEN it is no status', () => {
      const status = findByRole('status');

      expect(status).toBeNull();
    });
  });

  describe('GIVEN a notice with an action', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('actionLabel', 'Try again');
      await fixture.whenStable();
    });

    it('WHEN it shows THEN the button has the label', () => {
      const button = findButton();

      expect(button?.textContent.trim()).toBe('Try again');
    });

    it('WHEN it shows THEN the button is not read out with the message', () => {
      const status = findByRole('status');

      expect(status?.textContent).toBe('Saved');
    });

    it('WHEN the button is pressed THEN the action is emitted', () => {
      const onAction = vi.fn();

      fixture.componentInstance.action.subscribe(onAction);
      findButton()?.click();

      expect(onAction).toHaveBeenCalledOnce();
    });
  });
});
