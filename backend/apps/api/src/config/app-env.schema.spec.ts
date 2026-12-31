import { readAppEnv } from './app-env.schema.ts';

const REQUIRED = { DATABASE_PATH: ':memory:' };

const errorOf = (work: () => unknown): string => {
  try {
    work();
  } catch (error) {
    return String(error);
  }

  return 'no error';
};

describe('FEATURE: settings of the app', () => {
  describe('GIVEN only the required variable', () => {
    it('WHEN the settings are read THEN the others have their defaults', () => {
      const env = readAppEnv(REQUIRED);

      expect(env).toStrictEqual({ HOST: '127.0.0.1', PORT: 3000, LOG_LEVEL: 'info', DATABASE_PATH: ':memory:' });
    });
  });

  describe('GIVEN a value for every variable', () => {
    it('WHEN the settings are read THEN each value is taken over', () => {
      const source = {
        HOST: '::',
        PORT: '0',
        LOG_LEVEL: 'debug',
        APP_VERSION: '1.2.3',
        DATABASE_PATH: 'tmp/a.db',
        WEB_ROOT: 'dist/web'
      };

      const env = readAppEnv(source);

      expect(env).toStrictEqual({ ...source, PORT: 0 });
    });
  });

  describe('GIVEN empty values', () => {
    it('WHEN the settings are read THEN empty counts as missing', () => {
      const env = readAppEnv({ ...REQUIRED, HOST: '', PORT: '', LOG_LEVEL: '', APP_VERSION: '', WEB_ROOT: '' });

      expect(env).toStrictEqual({ HOST: '127.0.0.1', PORT: 3000, LOG_LEVEL: 'info', DATABASE_PATH: ':memory:' });
    });

    it('WHEN the database path is empty THEN the error names it', () => {
      const error = errorOf(() => readAppEnv({ DATABASE_PATH: '' }));

      expect(error).toContain('DATABASE_PATH (missing)');
    });
  });

  describe('GIVEN several wrong values', () => {
    it('WHEN the settings are read THEN one error names every variable and shows no value', () => {
      const error = errorOf(() => readAppEnv({ PORT: 'secret', LOG_LEVEL: 'loud' }));

      expect(error).toContain('PORT (wrong), LOG_LEVEL (wrong), DATABASE_PATH (missing)');
      expect(error).not.toMatch(/secret|loud/);
    });
  });

  describe('GIVEN a port at the edge', () => {
    it('WHEN it is 65535 THEN it is accepted', () => {
      const env = readAppEnv({ ...REQUIRED, PORT: '65535' });

      expect(env.PORT).toBe(65_535);
    });

    it.each(['65536', '-1', '80.5', '0x50', '1e3', ' ', '80 '])('WHEN it is "%s" THEN it is refused', (port) => {
      const error = errorOf(() => readAppEnv({ ...REQUIRED, PORT: port }));

      expect(error).toContain('PORT (wrong)');
    });
  });
});
