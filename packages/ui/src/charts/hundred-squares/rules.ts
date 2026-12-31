import { sumAmounts } from '../chart/amounts'

export interface SquaresPart {
  name: string
  amount: number
  // Instead of a color of the design.
  color?: string | undefined
}

export interface CountedPart {
  name: string
  amount: number
  color: string | undefined
  // Of the whole, from 0 to 1. Null for an amount below zero, which can't be a
  // part of a whole, and for something that is no number.
  share: number | null
  squares: number
  // The names behind parts that were joined.
  joinedNames: readonly string[]
}

interface CountRequest {
  parts: readonly SquaresPart[]
  // How many parts have squares of their own at most.
  mostParts: number
  writeOthers: (count: number) => string
}

interface PartOfWhole {
  index: number
  amount: number
  squares: number
  // What is left after the full squares, from 0 to 1.
  rest: number
}

interface SquarePlace {
  x: number
  y: number
}

export const SQUARE_COUNT = 100
export const SQUARES_IN_ROW = 10

// First everybody gets the full squares they have. The squares that are left go
// to the largest rests, one each, so the sum is always 100.
export function shareSquares(amounts: readonly number[]): number[] {
  const total = sumPositive(amounts)

  if (total <= 0) {
    return amounts.map(function giveNothing() {
      return 0
    })
  }

  const partsOfWhole: PartOfWhole[] = amounts.map(
    function giveFullSquares(amount, index) {
      const exactSquares = (Math.max(0, amount) / total) * SQUARE_COUNT
      const squares = Math.floor(exactSquares)

      return { index, amount, squares, rest: exactSquares - squares }
    },
  )

  let givenSquares = 0

  for (const part of partsOfWhole) {
    givenSquares += part.squares
  }

  const largestRestsFirst = [...partsOfWhole].sort(compareRests)
  const squaresLeft = SQUARE_COUNT - givenSquares

  for (const part of largestRestsFirst.slice(0, squaresLeft)) {
    part.squares += 1
  }

  return partsOfWhole.map(function readSquares({ squares }) {
    return squares
  })
}

// The larger amount wins between equal rests, then the one that came first.
function compareRests(first: PartOfWhole, second: PartOfWhole): number {
  if (first.rest != second.rest) {
    return second.rest - first.rest
  }

  if (first.amount != second.amount) {
    return second.amount - first.amount
  }

  return first.index - second.index
}

function sumPositive(amounts: readonly number[]): number {
  const positiveAmounts = amounts.map(function leaveOutLoss(amount) {
    return Math.max(0, amount)
  })

  return sumAmounts(positiveAmounts)
}

export function countParts({
  parts,
  mostParts,
  writeOthers,
}: CountRequest): CountedPart[] {
  function isPartOfWhole({ amount }: SquaresPart) {
    return Number.isFinite(amount) && amount >= 0
  }

  const partsOfWhole = parts.filter(isPartOfWhole)

  const partsOutsideWhole = parts.filter(function isOutsideWhole(part) {
    return isPartOfWhole(part) == false
  })

  const shownParts = joinSmallestParts(partsOfWhole, mostParts, writeOthers)
  const amounts = shownParts.map(function readAmount({ amount }) {
    return amount
  })

  const total = sumPositive(amounts)
  const squares = shareSquares(amounts)

  const countedParts = shownParts.map(function countPart(part, index) {
    let share = 0

    if (total > 0) {
      share = part.amount / total
    }

    return {
      name: part.name,
      amount: part.amount,
      color: part.color,
      share,
      squares: squares[index] ?? 0,
      joinedNames: part.joinedNames,
    }
  })

  const leftOutParts = partsOutsideWhole.map(function leaveOut(part) {
    return {
      name: part.name,
      amount: part.amount,
      color: part.color,
      share: null,
      squares: 0,
      joinedNames: [],
    }
  })

  return [...countedParts, ...leftOutParts]
}

interface ShownPart extends SquaresPart {
  joinedNames: readonly string[]
}

function joinSmallestParts(
  parts: readonly SquaresPart[],
  mostParts: number,
  writeOthers: (count: number) => string,
): ShownPart[] {
  if (parts.length <= mostParts) {
    return parts.map(function keepPart(part) {
      return { ...part, joinedNames: [] }
    })
  }

  const largestFirst = [...parts].sort(function compareAmounts(first, second) {
    return second.amount - first.amount
  })

  const largestParts = new Set(largestFirst.slice(0, mostParts - 1))
  const ownParts: ShownPart[] = []
  const joinedNames: string[] = []
  const joinedAmounts: number[] = []

  for (const part of parts) {
    if (largestParts.has(part)) {
      ownParts.push({ ...part, joinedNames: [] })
    } else {
      joinedNames.push(part.name)
      joinedAmounts.push(part.amount)
    }
  }

  const joinedPart: ShownPart = {
    name: writeOthers(joinedNames.length),
    amount: sumAmounts(joinedAmounts),
    joinedNames,
  }

  return [...ownParts, joinedPart]
}

// Whose square this is, or null while there is nothing to share.
export function findPartOfSquare(
  parts: readonly CountedPart[],
  square: number,
): CountedPart | null {
  let squaresBefore = 0

  for (const part of parts) {
    squaresBefore += part.squares

    if (square < squaresBefore) {
      return part
    }
  }

  return null
}

// A finger between two squares means the one before.
export function findSquareAt({ x, y }: SquarePlace, side: number): number {
  const squareSide = side / SQUARES_IN_ROW

  return findLine(y, squareSide) * SQUARES_IN_ROW + findLine(x, squareSide)
}

function findLine(place: number, squareSide: number): number {
  const line = Math.floor(place / squareSide)

  return Math.min(SQUARES_IN_ROW - 1, Math.max(0, line))
}
