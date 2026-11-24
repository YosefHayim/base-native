export function canDropStop(stopCount: number): boolean {
  const minimumStopCount = 2

  const isAtMinimum = stopCount <= minimumStopCount

  if (isAtMinimum) {
    return false
  }

  return true
}
