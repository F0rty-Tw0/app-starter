/** Also true for the query builders of database libraries, which have a function `then` but are no `Promise`. */
export const isPromiseLike = (value: unknown): value is PromiseLike<unknown> => {
  const canHaveFields = typeof value === 'object' || typeof value === 'function';

  if (!canHaveFields || value === null) return false;

  return 'then' in value && typeof value.then === 'function';
};
