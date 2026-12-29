interface PlacedRow {
  key: string
}

interface AddedUpRows {
  rows: readonly PlacedRow[]
  tops: readonly number[]
}

// Only until the first messages are drawn.
const FIRST_GUESS = 60

// Where each message of a long chat stands. Nobody knows how high a message is
// before it is drawn, so the others are taken to be as high as the first ones
// were on average. That lets the list jump to any message at once.
export function createRowPlaces() {
  const drawnHeights = new Map<string, number>()
  let guessedHeight: number | null = null
  let heightBefore = 0
  let addedUp: AddedUpRows | null = null

  function addUp(rows: readonly PlacedRow[]): AddedUpRows {
    // Guessed once: a new guess would move every message that isn't drawn.
    if (guessedHeight == null && drawnHeights.size > 0) {
      guessedHeight = readAverage([...drawnHeights.values()])
    }

    const tops: number[] = []
    let top = heightBefore

    for (const { key } of rows) {
      tops.push(top)
      top += drawnHeights.get(key) ?? guessedHeight ?? FIRST_GUESS
    }

    tops.push(top)

    return { rows, tops }
  }

  return {
    // What stands before the first row.
    rememberHeightBefore(height: number) {
      heightBefore = height
      addedUp = null
    },

    rememberRowHeight(key: string, height: number) {
      if (drawnHeights.get(key) != height) {
        drawnHeights.set(key, height)
        addedUp = null
      }
    },

    readPlace(rows: readonly PlacedRow[], index: number) {
      if (addedUp == null || addedUp.rows != rows) {
        addedUp = addUp(rows)
      }

      const offset = addedUp.tops[index] ?? 0
      const nextOffset = addedUp.tops[index + 1] ?? offset

      return { index, offset, length: nextOffset - offset }
    },
  }
}

function readAverage(heights: readonly number[]) {
  let total = 0

  for (const height of heights) {
    total += height
  }

  return total / heights.length
}
