/**
 * Whether the focus can move without taking the visitor away from something. A button that was switched off counts as
 * free: some browsers leave the focus on it, others drop it.
 */
export const isFocusFree = (document: Document): boolean => {
  const { activeElement, body } = document;

  if (activeElement === null || activeElement === body) return true;

  return activeElement.matches(':disabled');
};
