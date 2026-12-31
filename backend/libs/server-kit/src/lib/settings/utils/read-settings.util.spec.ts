import * as z from 'zod';

import { readSettings } from './read-settings.util.ts';

const PORT = z.coerce.number().int().max(65_535).default(3000);
const LOG_LEVEL = z.enum(['info', 'warn']).default('info');
const DATABASE_PATH = z.string();
const SETTINGS_SCHEMA = z.object({ PORT, LOG_LEVEL, DATABASE_PATH });

describe('FEATURE: read settings', () => {
  describe('GIVEN settings that fit the schema', () => {
    it('WHEN they are read THEN they come back parsed, without unknown names', () => {
      const settings = readSettings(SETTINGS_SCHEMA, { PORT: '80', LOG_LEVEL: 'warn', DATABASE_PATH: 'a.db', HOME: '/' });

      expect(settings).toStrictEqual({ PORT: 80, LOG_LEVEL: 'warn', DATABASE_PATH: 'a.db' });
    });

    it('WHEN a value is empty THEN its default is used', () => {
      const settings = readSettings(SETTINGS_SCHEMA, { PORT: '', DATABASE_PATH: 'a.db' });

      expect(settings.PORT).toBe(3000);
    });
  });

  describe('GIVEN settings that break the schema', () => {
    it('WHEN they are read THEN one error names each wrong variable once and shows no value', () => {
      const source = { PORT: '99999.5', LOG_LEVEL: 'secret', DATABASE_PATH: '' };

      const read = (): unknown => readSettings(SETTINGS_SCHEMA, source);

      expect(read).toThrow(/^Settings are missing or wrong: PORT \(wrong\), LOG_LEVEL \(wrong\), DATABASE_PATH \(missing\)$/);
    });

    it('WHEN a rule about the whole object fails THEN the error says so instead of naming a variable', () => {
      const schema = SETTINGS_SCHEMA.refine(() => false);

      const read = (): unknown => readSettings(schema, { DATABASE_PATH: 'a.db' });

      expect(read).toThrow(/^Settings are missing or wrong: \(a rule about several settings\)$/);
    });
  });
});
