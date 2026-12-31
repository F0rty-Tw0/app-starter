import { ignoreRecordedError } from './ignore-recorded-error.util.ts';

describe('FEATURE: ignore recorded error', () => {
  describe('GIVEN a call that fails', () => {
    it('WHEN its error is ignored THEN the call ends well', async () => {
      const call = Promise.reject(new Error('Offline'));

      await expect(call.catch(ignoreRecordedError)).resolves.toBeUndefined();
    });
  });
});
