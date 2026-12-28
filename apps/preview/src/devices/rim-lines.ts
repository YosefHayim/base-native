// Where each part of a rim starts, counted in whole pixels of the screen. Every
// part keeps at least one pixel, so no line gets blurred or lost.
export function placeRimLines(
  partWidths: readonly number[],
  pixelsPerUnit: number,
): number[] {
  const starts = [0]
  let exactEnd = 0

  for (const partWidth of partWidths) {
    exactEnd += partWidth

    const lastStart = starts.at(-1) ?? 0
    const roundedEnd = Math.round(exactEnd * pixelsPerUnit)

    starts.push(Math.max(lastStart + 1, roundedEnd))
  }

  return starts
}
