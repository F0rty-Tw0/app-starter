import { TestBed } from '@angular/core/testing';

import { APP_NAME } from '@app/shared-common';

import { AppComponent } from './app.component.ts';

describe('FEATURE: app', () => {
  describe('GIVEN the started app', () => {
    it('WHEN it renders THEN the name of the app shows', async () => {
      const fixture = TestBed.createComponent(AppComponent);

      await fixture.whenStable();

      expect(fixture.nativeElement).toHaveProperty('textContent', APP_NAME);
    });
  });
});
