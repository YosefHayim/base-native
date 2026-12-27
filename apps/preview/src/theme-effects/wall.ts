import { ROUND_MILLISECONDS } from './loop'

interface BoxPlace {
  // Counted from the first box.
  place: number
  columns: number
}

const COLUMN_DELAY_MILLISECONDS = 300

// Half of the time from one change to the next. So the rows above and below never
// change together with a box, however many columns the wall has.
const ROW_DELAY_MILLISECONDS = 900

const NARROWEST_WALL_WITH_THREE = 480

export function countColumns(wallWidth: number): number {
  if (wallWidth < NARROWEST_WALL_WITH_THREE) {
    return 2
  }

  return 3
}

export function readStartTime({ place, columns }: BoxPlace): number {
  const column = place % columns
  const row = Math.floor(place / columns)
  const delay =
    column * COLUMN_DELAY_MILLISECONDS + row * ROW_DELAY_MILLISECONDS

  // No box waits longer than one round.
  return delay % ROUND_MILLISECONDS
}
