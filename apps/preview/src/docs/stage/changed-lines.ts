// The lines of the new code that the old code didn't have, counted from 0.
export function findChangedLines(oldSample: string, newSample: string) {
  const oldLines = oldSample.split('\n')
  const changedLines: number[] = []

  for (const [position, line] of newSample.split('\n').entries()) {
    if (oldLines.includes(line) == false) {
      changedLines.push(position)
    }
  }

  return changedLines
}
