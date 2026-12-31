import type { RequestFacts } from '../../common/wide-event.type.ts';

export const REQUEST_FACTS_STUB: RequestFacts = {
  method: 'GET',
  url: '/cars/7',
  route: '/cars/:id',
  userAgent: 'test',
  version: '1.2.3',
  statusCode: 200
};
