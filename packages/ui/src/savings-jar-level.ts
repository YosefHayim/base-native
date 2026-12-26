// The jar is drawn on a sheet of this size, and made smaller from there.
export const SHEET_WIDTH = 240
export const SHEET_HEIGHT = 300

export const FLOOR_Y = 260
export const GOAL_Y = 114
export const DROP_START_Y = -6

const HIDDEN_BELOW_FLOOR = 16
const LONGEST_FALL_MILLISECONDS = 640
const MOST_MARKS = 19

export function findFilledShare(value: number, max: number): number {
  if (max <= 0 || value <= 0) {
    return 0
  }

  if (value >= max) {
    return 1
  }

  return value / max
}

// Waves would still show above the floor, so an empty jar keeps them under it.
export function findSurfaceY(filledShare: number): number {
  if (filledShare == 0) {
    return FLOOR_Y + HIDDEN_BELOW_FLOOR
  }

  return FLOOR_Y - filledShare * (FLOOR_Y - GOAL_Y)
}

export function findLandingY(filledShare: number): number {
  const surfaceY = findSurfaceY(filledShare)

  return Math.min(surfaceY, FLOOR_Y)
}

// A falling thing gets faster, so half the way takes more than half the time.
export function findFallMilliseconds(landingY: number): number {
  const longestFall = FLOOR_Y - DROP_START_Y
  const fall = landingY - DROP_START_Y

  return LONGEST_FALL_MILLISECONDS * Math.sqrt(fall / longestFall)
}

export function listMarkAmounts(markEvery: number, max: number): number[] {
  if (markEvery <= 0 || max <= 0) {
    return []
  }

  const markCount = Math.ceil(max / markEvery) - 1

  if (markCount > MOST_MARKS) {
    return []
  }

  const amounts = Array.from({ length: markCount }, function countUp(_, place) {
    return (place + 1) * markEvery
  })

  return amounts.filter(function isBelowGoal(amount) {
    return amount < max
  })
}
