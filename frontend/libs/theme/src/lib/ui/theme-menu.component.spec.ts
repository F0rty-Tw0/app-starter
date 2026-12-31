import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';

import type { UiThemeMenuLabels } from '../common/theme.type.ts';
import { UiThemeMenuComponent } from './theme-menu.component.ts';

const LABELS: UiThemeMenuLabels = { menu: 'Theme', system: 'Automatic', light: 'Light', dark: 'Dark' };

describe('FEATURE: theme menu', () => {
  describe('GIVEN the choice is dark', () => {
    let fixture: ComponentFixture<UiThemeMenuComponent>;
    let menu: MatMenuHarness;

    beforeEach(async () => {
      fixture = TestBed.createComponent(UiThemeMenuComponent);
      fixture.componentRef.setInput('choice', 'dark');
      fixture.componentRef.setInput('labels', LABELS);
      menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
    });

    it('WHEN the menu is closed THEN its button names the menu and the choice', async () => {
      const button = await menu.host();

      expect(await button.getAttribute('aria-label')).toBe('Theme: Dark');
    });

    it('WHEN the choice changes THEN the button names the new one', async () => {
      fixture.componentRef.setInput('choice', 'system');

      const button = await menu.host();

      expect(await button.getAttribute('aria-label')).toBe('Theme: Automatic');
    });

    it('WHEN the menu opens THEN it offers the three choices', async () => {
      await menu.open();

      const items = await menu.getItems();
      const texts = await Promise.all(items.map(async (item) => item.getText()));

      expect(texts).toStrictEqual(['Automatic', 'Light', 'Dark']);
    });

    it('WHEN the menu opens THEN dark alone is checked', async () => {
      await menu.open();

      const items = await menu.getItems();
      const hosts = await Promise.all(items.map(async (item) => item.host()));
      const states = await Promise.all(hosts.map(async (host) => host.getAttribute('aria-checked')));

      expect(states).toStrictEqual(['false', 'false', 'true']);
    });

    it('WHEN the menu opens THEN its items are radio items', async () => {
      await menu.open();

      const items = await menu.getItems();
      const hosts = await Promise.all(items.map(async (item) => item.host()));
      const roles = await Promise.all(hosts.map(async (host) => host.getAttribute('role')));

      expect(roles).toStrictEqual(['menuitemradio', 'menuitemradio', 'menuitemradio']);
    });

    it.each([
      { text: 'Automatic', expected: 'system' },
      { text: 'Light', expected: 'light' },
      { text: 'Dark', expected: 'dark' }
    ])('WHEN $text is pressed THEN $expected is emitted', async ({ text, expected }) => {
      const onChosen = vi.fn();

      fixture.componentInstance.chosen.subscribe(onChosen);
      await menu.open();
      await menu.clickItem({ text });

      expect(onChosen).toHaveBeenCalledExactlyOnceWith(expected);
    });
  });
});
