import { withoutKeys } from './without-keys.util.ts';

describe('FEATURE: fields without some keys', () => {
  describe('GIVEN fields of which one is not allowed', () => {
    it('WHEN the keys are taken out THEN the other fields stay', () => {
      const kept = withoutKeys({ level: 'x', noteId: 7 }, ['level', 'time']);

      expect(kept).toStrictEqual({ noteId: 7 });
    });

    it('WHEN the keys are taken out THEN the given fields are unchanged', () => {
      const fields = { level: 'x', noteId: 7 };

      withoutKeys(fields, ['level']);

      expect(fields).toStrictEqual({ level: 'x', noteId: 7 });
    });
  });
});
