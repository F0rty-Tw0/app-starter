export const millisecondsBetween = (start: number, end: number): number => {
  const hundredths = Math.round((end - start) * 100);

  return hundredths / 100;
};
