export interface QrModules {
  side: number
  dark: readonly (readonly boolean[])[]
}

export interface QrSquare {
  x: number
  y: number
}

// Squares that all go the same way, so one layer carries them together.
export interface QrJourney {
  across: number
  down: number
  // Where they arrive.
  squares: readonly QrSquare[]
}

export interface QrChange {
  staying: readonly QrSquare[]
  journeys: readonly QrJourney[]
  // What is left over: one code has more dark squares than the other.
  leaving: readonly QrSquare[]
  arriving: readonly QrSquare[]
}

// How the squares of one code become the other. A square that is dark in both
// stays, and most of the others slide to a free place.
export function planQrChange(from: QrModules, to: QrModules): QrChange {
  const oldSquares = listDarkSquares(from)
  const newSquares = listDarkSquares(to)

  // The squares of a code with another side have another size.
  if (from.side != to.side) {
    return {
      staying: [],
      journeys: [],
      leaving: oldSquares,
      arriving: newSquares,
    }
  }

  const staying = newSquares.filter(function wasDark(square) {
    return isDark(from, square)
  })
  let leaving = oldSquares.filter(function turnsLight(square) {
    return isDark(to, square) == false
  })
  const freePlaces = new Map<string, QrSquare>()

  for (const square of newSquares) {
    if (isDark(from, square) == false) {
      freePlaces.set(nameSquare(square), square)
    }
  }

  const journeys: QrJourney[] = []

  for (const { across, down } of JOURNEY_DIRECTIONS) {
    const arrived: QrSquare[] = []
    const stillLeaving: QrSquare[] = []

    for (const square of leaving) {
      const placeName = nameSquare({ x: square.x + across, y: square.y + down })
      const freePlace = freePlaces.get(placeName)

      if (freePlace == null) {
        stillLeaving.push(square)
      } else {
        freePlaces.delete(placeName)
        arrived.push(freePlace)
      }
    }

    leaving = stillLeaving

    if (arrived.length > 0) {
      journeys.push({ across, down, squares: arrived })
    }
  }

  return { staying, journeys, leaving, arriving: [...freePlaces.values()] }
}

export function listDarkSquares(code: QrModules): QrSquare[] {
  const squares: QrSquare[] = []

  for (const [y, line] of code.dark.entries()) {
    for (const [x, isDarkSquare] of line.entries()) {
      if (isDarkSquare) {
        squares.push({ x, y })
      }
    }
  }

  return squares
}

function isDark(code: QrModules, { x, y }: QrSquare): boolean {
  return code.dark[y]?.[x] == true
}

function nameSquare({ x, y }: QrSquare): string {
  return `${x}-${y}`
}

// The ways a square can slide, in squares. They are tried in this order, the
// longest first, so most squares make a journey that can be seen.
const JOURNEY_DIRECTIONS = [
  { across: 5, down: 0 },
  { across: 0, down: 5 },
  { across: -5, down: 0 },
  { across: 0, down: -5 },
  { across: 3, down: 0 },
  { across: 0, down: 3 },
  { across: -3, down: 0 },
  { across: 0, down: -3 },
  { across: 2, down: 0 },
  { across: 0, down: 2 },
  { across: -2, down: 0 },
  { across: 0, down: -2 },
  { across: 4, down: 4 },
  { across: -4, down: 4 },
  { across: -4, down: -4 },
  { across: 4, down: -4 },
]
