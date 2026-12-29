// With the web types of Expo, a size in a style can also be text like '2rem'.
// A control that counts with the size can only use a number.
export function readPoints(size: unknown, usualPoints: number): number {
  if (typeof size == 'number') {
    return size
  }

  return usualPoints
}
