import { apiErrorSchema } from './api-error.schema.ts';
import { API_ERROR_STUB } from './test/stubs/api-error.stub.ts';

describe('FEATURE: API error schema', () => {
  describe('GIVEN an error answer that fits the contract', () => {
    it.each([{ statusCode: 400 }, { statusCode: 404 }, { statusCode: 599 }])(
      'WHEN an answer with status $statusCode is parsed THEN it comes back unchanged',
      ({ statusCode }) => {
        const answer = { ...API_ERROR_STUB, statusCode };

        const parsed = apiErrorSchema.parse(answer);

        expect(parsed).toStrictEqual(answer);
      }
    );
  });

  describe('GIVEN an error answer that breaks the contract', () => {
    it.each([
      { name: 'a status below 400', key: 'statusCode', value: 399 },
      { name: 'a status above 599', key: 'statusCode', value: 600 },
      { name: 'a status that is no whole number', key: 'statusCode', value: 404.5 },
      { name: 'an empty code', key: 'code', value: '' },
      { name: 'no message', key: 'message', value: undefined },
      { name: 'no request id', key: 'requestId', value: undefined }
    ])('WHEN an answer with $name is parsed THEN it is refused', ({ key, value }) => {
      const result = apiErrorSchema.safeParse({ ...API_ERROR_STUB, [key]: value });

      expect(result.success).toBe(false);
    });
  });
});
