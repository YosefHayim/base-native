import { keepBetween } from '../../device/keep-between'

export type SeatState = 'free' | 'taken'
export type SeatKind = 'legroom' | 'wheelchair'
export type SeatMapLayout = 'curved' | 'straight'

export interface Seat {
  id: string
  label: string
  state: SeatState
  kind?: SeatKind
  price?: number
  aisleBefore?: boolean
}

export interface SeatRow {
  id: string
  label: string
  seats: readonly Seat[]
}

export interface PlacedSeat {
  seat: Seat
  rowLabel: string
  rowIndex: number
  left: number
  top: number
  tilt: number
}

export interface PlacedRowName {
  id: string
  label: string
  startTop: number
}

export interface SeatPlan {
  width: number
  height: number
  seats: PlacedSeat[]
  rowNames: PlacedRowName[]
}

export interface SeatChoice {
  rows: readonly SeatRow[]
  chosenIds: readonly string[]
  pressedId: string
  max: number
  together: number
}

export interface SeatAnswer {
  chosenIds: string[]
  refusal?: 'full' | 'noRoom'
}

export const SEAT_SIDE = 26
export const NAME_WIDTH = 22

const SEAT_STEP = 29
const ROW_STEP = 34
const AISLE_WIDTH = 18
const CURVE_DEPTH = 26
const PLAN_PADDING = 4

function measureRow(row: SeatRow) {
  const aisles = row.seats.filter(function startsAfterAisle(seat) {
    return seat.aisleBefore == true
  })

  return row.seats.length * SEAT_STEP + aisles.length * AISLE_WIDTH
}

// Ends of a curved row come nearer to the stage, which is above the plan.
function bendRow(fromMiddle: number, layout: SeatMapLayout) {
  if (layout == 'straight') {
    return { drop: CURVE_DEPTH, tilt: 0 }
  }

  return {
    drop: CURVE_DEPTH - CURVE_DEPTH * fromMiddle * fromMiddle,
    tilt: -16 * fromMiddle,
  }
}

export function placeSeats(
  rows: readonly SeatRow[],
  layout: SeatMapLayout,
): SeatPlan {
  const rowWidths = rows.map(measureRow)
  const widestRow = Math.max(SEAT_STEP, ...rowWidths)
  const width = widestRow + NAME_WIDTH * 2
  const seats: PlacedSeat[] = []
  const rowNames: PlacedRowName[] = []

  for (const [rowIndex, row] of rows.entries()) {
    const rowTop = PLAN_PADDING + rowIndex * ROW_STEP
    let left = NAME_WIDTH + (widestRow - measureRow(row)) / 2

    for (const seat of row.seats) {
      if (seat.aisleBefore) {
        left += AISLE_WIDTH
      }

      const middle = left + SEAT_STEP / 2
      const fromMiddle = (middle - width / 2) / (widestRow / 2)
      const bend = bendRow(fromMiddle, layout)

      seats.push({
        seat,
        rowIndex,
        rowLabel: row.label,
        left: left + (SEAT_STEP - SEAT_SIDE) / 2,
        top: rowTop + bend.drop,
        tilt: bend.tilt,
      })

      left += SEAT_STEP
    }

    const endBend = bendRow(1, layout)

    rowNames.push({
      id: row.id,
      label: row.label,
      startTop: rowTop + endBend.drop,
    })
  }

  const height = PLAN_PADDING * 2 + rows.length * ROW_STEP + CURVE_DEPTH

  return { width, height, seats, rowNames }
}

export function keepFreeIds(
  rows: readonly SeatRow[],
  chosenIds: readonly string[],
) {
  const freeIds = new Set<string>()

  for (const row of rows) {
    for (const seat of row.seats) {
      if (seat.state == 'free') {
        freeIds.add(seat.id)
      }
    }
  }

  return chosenIds.filter(function isStillFree(id) {
    return freeIds.has(id)
  })
}

// Neighbours never reach across an aisle.
function splitAtAisles(row: SeatRow) {
  let block: Seat[] = []
  const blocks = [block]

  for (const seat of row.seats) {
    if (seat.aisleBefore) {
      block = []
      blocks.push(block)
    }

    block.push(seat)
  }

  return blocks
}

function findNeighbours(choice: SeatChoice) {
  for (const row of choice.rows) {
    const blocks = splitAtAisles(row)
    const block = blocks.find(function holdsPressedSeat(seats) {
      return seats.some(function isPressed(seat) {
        return seat.id == choice.pressedId
      })
    })

    if (block == null) {
      continue
    }

    return pickCentralRun(block, choice)
  }

  return undefined
}

// Of all free runs that hold the pressed seat, the one nearest the row's middle.
function pickCentralRun(block: Seat[], choice: SeatChoice) {
  const pressedPlace = block.findIndex(function isPressed(seat) {
    return seat.id == choice.pressedId
  })
  const bestStart = (block.length - choice.together) / 2
  const runs = block
    .map(function takeRun(_seat, start) {
      return { start, seats: block.slice(start, start + choice.together) }
    })
    .filter(function isUsable(run) {
      const holdsPressed =
        run.start <= pressedPlace && pressedPlace < run.start + choice.together
      const isAllFree = run.seats.every(function isFree(seat) {
        return seat.state == 'free'
      })

      return holdsPressed && isAllFree && run.seats.length == choice.together
    })

  runs.sort(function byDistanceFromMiddle(first, second) {
    return (
      Math.abs(first.start - bestStart) - Math.abs(second.start - bestStart)
    )
  })

  return runs[0]?.seats.map(function readId(seat) {
    return seat.id
  })
}

export function chooseSeat(choice: SeatChoice): SeatAnswer {
  const chosenIds = keepFreeIds(choice.rows, choice.chosenIds)
  const freeIds = keepFreeIds(choice.rows, [choice.pressedId])

  if (freeIds.length == 0) {
    return { chosenIds }
  }

  if (chosenIds.includes(choice.pressedId)) {
    if (choice.together > 1) {
      return { chosenIds: [] }
    }

    const othersIds = chosenIds.filter(function isOther(id) {
      return id != choice.pressedId
    })

    return { chosenIds: othersIds }
  }

  if (choice.together > 1) {
    const neighbourIds = findNeighbours(choice)

    if (neighbourIds == null) {
      return { chosenIds, refusal: 'noRoom' }
    }

    return { chosenIds: neighbourIds }
  }

  if (chosenIds.length >= choice.max) {
    return { chosenIds, refusal: 'full' }
  }

  return { chosenIds: [...chosenIds, choice.pressedId] }
}

// The seats stand in the order of their rows, so a row without seats is skipped.
function findNextRowIndex(plan: SeatPlan, fromRowIndex: number, key: string) {
  if (key == 'ArrowUp') {
    return plan.seats.findLast(function isAbove(placed) {
      return placed.rowIndex < fromRowIndex
    })?.rowIndex
  }

  return plan.seats.find(function isBelow(placed) {
    return placed.rowIndex > fromRowIndex
  })?.rowIndex
}

// The seat an arrow key leads to, or the same one at the edge of the room.
export function walkSeats(plan: SeatPlan, fromId: string, key: string) {
  const from = plan.seats.find(function isFrom(placed) {
    return placed.seat.id == fromId
  })

  if (from == null) {
    return fromId
  }

  if (key == 'ArrowLeft' || key == 'ArrowRight') {
    const rowSeats = plan.seats.filter(function isSameRow(placed) {
      return placed.rowIndex == from.rowIndex
    })
    let step = 1

    if (key == 'ArrowLeft') {
      step = -1
    }

    const next = rowSeats[rowSeats.indexOf(from) + step]

    if (next == null) {
      return fromId
    }

    return next.seat.id
  }

  const nextRowIndex = findNextRowIndex(plan, from.rowIndex, key)
  const nextRow = plan.seats.filter(function isInNextRow(placed) {
    return placed.rowIndex == nextRowIndex
  })

  nextRow.sort(function byDistance(first, second) {
    return Math.abs(first.left - from.left) - Math.abs(second.left - from.left)
  })

  const [nearest] = nextRow

  if (nearest == null) {
    return fromId
  }

  return nearest.seat.id
}

// Keeps the plan inside its window, or centred when it is the smaller one.
export function limitShift(shift: number, windowSize: number, size: number) {
  if (size <= windowSize) {
    return (windowSize - size) / 2
  }

  return keepBetween(shift, windowSize - size, 0)
}
