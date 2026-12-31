import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';

import type { UiLanguageOption } from '../common/language.type.ts';
import { UiLanguageMenuComponent } from './language-menu.component.ts';

const LANGUAGES: UiLanguageOption[] = [
  { code: 'en', name: 'English' },
  { code: 'da', name: 'Dansk' }
];

describe('FEATURE: language menu', () => {
  describe('GIVEN the language is Danish', () => {
    let fixture: ComponentFixture<UiLanguageMenuComponent>;
    let menu: MatMenuHarness;

    beforeEach(async () => {
      fixture = TestBed.createComponent(UiLanguageMenuComponent);
      fixture.componentRef.setInput('label', 'Sprog');
      fixture.componentRef.setInput('language', 'da');
      fixture.componentRef.setInput('languages', LANGUAGES);
      menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
    });

    it('WHEN the menu is closed THEN its button shows the language', async () => {
      const text = await menu.getTriggerText();

      expect(text).toBe('Dansk');
    });

    it('WHEN the menu is closed THEN its button names the menu and the language', async () => {
      const button = await menu.host();

      expect(await button.getAttribute('aria-label')).toBe('Sprog: Dansk');
    });

    it('WHEN the menu opens THEN it offers each language by its own name', async () => {
      await menu.open();

      const items = await menu.getItems();
      const texts = await Promise.all(items.map(async (item) => item.getText()));

      expect(texts).toStrictEqual(['English', 'Dansk']);
    });

    it.each([
      { attribute: 'role', expected: ['menuitemradio', 'menuitemradio'] },
      { attribute: 'aria-checked', expected: ['false', 'true'] },
      { attribute: 'lang', expected: ['en', 'da'] }
    ])('WHEN the menu opens THEN $attribute of the items is $expected', async ({ attribute, expected }) => {
      await menu.open();

      const items = await menu.getItems();
      const hosts = await Promise.all(items.map(async (item) => item.host()));
      const values = await Promise.all(hosts.map(async (host) => host.getAttribute(attribute)));

      expect(values).toStrictEqual(expected);
    });

    it('WHEN a language is pressed THEN its code is emitted', async () => {
      const onChosen = vi.fn();

      fixture.componentInstance.chosen.subscribe(onChosen);
      await menu.open();
      await menu.clickItem({ text: 'English' });

      expect(onChosen).toHaveBeenCalledExactlyOnceWith('en');
    });
  });

  describe('GIVEN a language that is not in the list', () => {
    it('WHEN the menu is closed THEN its button shows the code', async () => {
      const fixture = TestBed.createComponent(UiLanguageMenuComponent);

      fixture.componentRef.setInput('label', 'Language');
      fixture.componentRef.setInput('language', 'fr');
      fixture.componentRef.setInput('languages', LANGUAGES);

      const menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);

      expect(await menu.getTriggerText()).toBe('fr');
    });
  });
});
