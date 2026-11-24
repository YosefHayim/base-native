const EMPTY_PROGRESS = 0
const FULL_PROGRESS = 100

export function clampProgress(value: number | null): number {
  const isMissing = value == null

  if (isMissing) {
    return EMPTY_PROGRESS
  }

  const isBelowEmpty = value < EMPTY_PROGRESS

  if (isBelowEmpty) {
    return EMPTY_PROGRESS
  }

  const isAboveFull = value > FULL_PROGRESS

  if (isAboveFull) {
    return FULL_PROGRESS
  }

  return value
}
