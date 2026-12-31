import type { WideEventDraft } from '../common/wide-event.type.ts';
import { trackOperation } from './track-operation.ts';
import { runWithWideEvent, startWideEvent } from './wide-event.ts';

const failNow = (): never => {
  throw new Error('no such car');
};

const failLater = async (): Promise<never> => {
  await Promise.resolve();

  return failNow();
};

const ANY_NUMBER: unknown = expect.any(Number);

describe('FEATURE: track operation', () => {
  describe('GIVEN work inside a request', () => {
    let draft: WideEventDraft;
    let run: (work: () => void) => void;

    beforeEach(() => {
      draft = startWideEvent({});
      run = (work): void => runWithWideEvent(draft, work);
    });

    it('WHEN it returns a value THEN the value comes back and the operation is ok', () => {
      run(() => {
        const name = trackOperation('cars.find', () => 'Saab');

        expect(name).toBe('Saab');
      });

      expect(draft.operations).toStrictEqual([{ name: 'cars.find', durationMs: ANY_NUMBER, isOk: true }]);
    });

    it('WHEN it throws THEN the error comes through and the operation is not ok', () => {
      run(() => {
        const track = (): unknown => trackOperation('cars.find', failNow);

        expect(track).toThrow('no such car');
      });

      expect(draft.operations).toMatchObject([{ name: 'cars.find', isOk: false }]);
    });

    it('WHEN it returns a promise THEN the operation lasts until the promise ends', async () => {
      const wait = async (): Promise<string> => {
        await new Promise((resolve) => setTimeout(resolve, 30));

        return 'Saab';
      };
      let result: Promise<string> | undefined;

      run(() => {
        result = trackOperation('cars.find', wait);
      });
      const name = await result;

      expect(name).toBe('Saab');
      expect(draft.operations).toMatchObject([{ name: 'cars.find', isOk: true }]);
      expect(draft.operations[0]?.durationMs).toBeGreaterThan(20);
    });

    it('WHEN its promise fails THEN the error comes through and the operation is not ok', async () => {
      let result: Promise<never> | undefined;

      run(() => {
        result = trackOperation('cars.find', failLater);
      });

      await expect(result).rejects.toThrow('no such car');
      expect(draft.operations).toMatchObject([{ name: 'cars.find', isOk: false }]);
    });
  });

  describe('GIVEN work outside a request', () => {
    it('WHEN it is tracked THEN it runs and its value comes back', () => {
      const name = trackOperation('cars.find', () => 'Saab');

      expect(name).toBe('Saab');
    });
  });
});
