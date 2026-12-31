import { sumAmounts } from '../chart/amounts'

export interface RankedListRow {
  name: string
  amount: number
  // Instead of the accent of the design.
  color?: string | undefined
}

export interface PlacedRow extends RankedListRow {
  // Rows with the same amount share a place, and the next one skips it. Null
  // for a row without a number.
  place: number | null
  // Of everything together. Null as soon as one amount is below zero.
  share: number | null
  // To the next row with more. The first place has none.
  behind: number | null
  // To the next row with less. Only the first place has it.
  ahead: number | null
}

export interface BarScale {
  // Zero is always on the scale, so the lengths can be compared.
  lowest: number
  highest: number
}

export interface PlacedBar {
  // Both from 0 to 1 of the room.
  start: number
  length: number
}

// The largest amount first. Equal amounts stay in the order of the app. Rows
// without a number are the last ones.
export function placeRows(rows: readonly RankedListRow[]): PlacedRow[] {
  const rowsWithNumber = listRowsWithNumber(rows)

  const rowsWithoutNumber = rows.filter(function hasNoNumber({ amount }) {
    return Number.isFinite(amount) == false
  })

  const largestFirst = [...rowsWithNumber].sort(
    function compareAmounts(first, second) {
      return second.amount - first.amount
    },
  )

  const total = readTotalOfParts(rowsWithNumber)

  const placedRows = largestFirst.map(function placeRow(row) {
    const rowsWithMore = largestFirst.filter(function hasMore({ amount }) {
      return amount > row.amount
    })
    const rowWithLess = largestFirst.find(function hasLess({ amount }) {
      return amount < row.amount
    })

    const nextRowWithMore = rowsWithMore.at(-1)
    let share: number | null = null
    let behind: number | null = null
    let ahead: number | null = null

    if (total != null) {
      share = row.amount / total
    }

    if (nextRowWithMore != null) {
      behind = sumAmounts([nextRowWithMore.amount, -row.amount])
    }

    if (nextRowWithMore == null && rowWithLess != null) {
      ahead = sumAmounts([row.amount, -rowWithLess.amount])
    }

    return { ...row, place: rowsWithMore.length + 1, share, behind, ahead }
  })

  const lastRows = rowsWithoutNumber.map(function leaveUnplaced(row) {
    return { ...row, place: null, share: null, behind: null, ahead: null }
  })

  return [...placedRows, ...lastRows]
}

function listRowsWithNumber(rows: readonly RankedListRow[]): RankedListRow[] {
  return rows.filter(function hasNumber({ amount }) {
    return Number.isFinite(amount)
  })
}

// Profits and losses don't add up to a whole that a row could be a part of.
function readTotalOfParts(rows: readonly RankedListRow[]): number | null {
  let total = 0

  for (const { amount } of rows) {
    if (amount < 0) {
      return null
    }

    total += amount
  }

  if (total == 0) {
    return null
  }

  return total
}

export function describeBarScale(rows: readonly RankedListRow[]): BarScale {
  let lowest = 0
  let highest = 0

  for (const { amount } of listRowsWithNumber(rows)) {
    lowest = Math.min(lowest, amount)
    highest = Math.max(highest, amount)
  }

  return { lowest, highest }
}

// A bar starts at zero. One below zero reaches from there to the other side.
export function placeBar(
  amount: number,
  { lowest, highest }: BarScale,
): PlacedBar {
  const wholeLength = highest - lowest

  if (wholeLength == 0 || Number.isFinite(amount) == false) {
    return { start: 0, length: 0 }
  }

  const zeroPlace = Math.abs(lowest) / wholeLength
  const length = Math.abs(amount) / wholeLength

  if (amount < 0) {
    return { start: zeroPlace - length, length }
  }

  return { start: zeroPlace, length }
}
