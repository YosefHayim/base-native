import { keepBetween } from '../../device/keep-between'

export type PunchHole = 'circle' | 'heart' | 'star'

export interface HolePlace {
  // A person never holds the punch quite straight, so each hole sits a little
  // beside its printed ring.
  shiftX: number
  shiftY: number
  turn: number
}

export interface DotFall {
  // From the moment it is cut out to the moment it is gone.
  across: number[]
  down: number[]
  turn: number
  flips: number
}

const MOST_COLUMNS = 6
const FULL_ROW_COLUMNS = [6, 5, 4]
const FALL_DISTANCE = 190
const HOP_HEIGHT = 16

// The share of the time at each moment of the fall that is told below.
export const FALL_MOMENTS = [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 1]

export function keepHoleCount(total: number): number {
  if (Number.isFinite(total) == false) {
    return 1
  }

  return Math.max(1, Math.floor(total))
}

// Nobody has half a punch, and never more punches than holes.
export function keepPunches(value: number, total: number): number {
  if (Number.isNaN(value)) {
    return 0
  }

  return keepBetween(Math.floor(value), 0, total)
}

export function countPunchesLeft(value: number, total: number): number {
  return total - keepPunches(value, total)
}

// The holes are punched one after the other. A full card stays as it is.
export function punchNext(value: number, total: number): number {
  return keepPunches(keepPunches(value, total) + 1, total)
}

// The holes that were just punched, so that only their dots fall. A new card
// has none.
export function listNewHoles(before: number, now: number): number[] {
  const holes: number[] = []

  for (let hole = before; hole < now; hole += 1) {
    holes.push(hole)
  }

  return holes
}

// Up to six holes stand in one row. More are shared out in full rows when that
// works out, and in two rows when they fit.
export function pickColumns(total: number): number {
  if (total <= MOST_COLUMNS) {
    return total
  }

  const halfOfThem = Math.ceil(total / 2)

  if (halfOfThem <= MOST_COLUMNS) {
    return halfOfThem
  }

  const evenColumns = FULL_ROW_COLUMNS.find(function fillsEveryRow(columns) {
    return total % columns == 0
  })

  return evenColumns ?? MOST_COLUMNS
}

// The same hole sits at the same place every time the card is drawn.
export function placeHole(hole: number): HolePlace {
  return {
    shiftX: (((hole * 7) % 5) - 2) * 0.9,
    shiftY: (((hole * 3) % 5) - 2) * 0.8,
    turn: (((hole * 11) % 7) - 3) * 4,
  }
}

// The dot hops out of the punch and falls, each one its own way.
export function planDotFall(hole: number): DotFall {
  const side = (((hole * 5) % 7) - 3) / 3
  const drift = side * 34

  return {
    across: FALL_MOMENTS.map(function drawAcross(moment) {
      return drift * moment + Math.sin(moment * Math.PI * 2) * 7
    }),
    down: FALL_MOMENTS.map(function drawDown(moment) {
      const hop = Math.sin(Math.min(1, moment / 0.35) * Math.PI) * HOP_HEIGHT

      return moment * moment * FALL_DISTANCE - hop
    }),
    turn: 160 + side * 120,
    flips: 2 + (hole % 3),
  }
}
