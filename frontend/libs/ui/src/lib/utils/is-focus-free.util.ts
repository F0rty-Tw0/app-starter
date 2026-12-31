/**
 * Whether the focus can move to the target without taking the visitor away from something. A button that was switched
 * off counts as free: some browsers leave the focus on it, others drop it. So does what contains the target: Safari on
 * a Mac gives the focus of a clicked button to the nearest element around it that takes one, up to the body.
 */
export const isFocusFree = (target: HTMLElement): boolean => {
  const { activeElement } = target.ownerDocument;

  if (activeElement === null) return true;

  return activeElement.contains(target) || activeElement.matches(':disabled');
};
