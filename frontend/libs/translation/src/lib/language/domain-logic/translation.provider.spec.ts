import { Component } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TranslocoPipe } from '@jsverse/transloco';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { provideStore } from '@ngxs/store';

import { TEXT_LOADERS_STUB } from '../../test/stubs/texts.stub.ts';
import { LanguageService } from './language.service.ts';
import { provideTranslation } from './translation.provider.ts';

@Component({
  selector: 'app-greeting',
  imports: [TranslocoPipe],
  template: "{{ 'greeting' | transloco: { name: '{' + '{name}' + '}' } }}"
})
class GreetingComponent {}

describe('FEATURE: translation provider', () => {
  describe('GIVEN a page that puts a value into a text', () => {
    let fixture: ComponentFixture<GreetingComponent>;

    beforeEach(async () => {
      const storagePlugin = withNgxsStoragePlugin({ keys: [] });

      localStorage.clear();
      TestBed.configureTestingModule({
        providers: [provideStore([], storagePlugin), provideTranslation(TEXT_LOADERS_STUB), provideRouter([])]
      });
      await TestBed.inject(LanguageService).choose('en');
      fixture = TestBed.createComponent(GreetingComponent);
      await fixture.whenStable();
    });

    it('WHEN the value holds a placeholder THEN it stays as it is', () => {
      expect(fixture.nativeElement).toHaveProperty('textContent', 'Hello {{name}}');
    });

    it('WHEN another language is chosen THEN the open page changes its text', async () => {
      await TestBed.inject(LanguageService).choose('da');
      await fixture.whenStable();

      expect(fixture.nativeElement).toHaveProperty('textContent', 'Hej {{name}}');
    });
  });
});
