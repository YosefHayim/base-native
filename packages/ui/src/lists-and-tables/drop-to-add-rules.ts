export interface RowPlace {
  top: number
  height: number
}

interface CarriedPlus {
  rowPlaces: readonly RowPlace[]
  gapHeight: number
  // From the top left corner of the list to the middle of the plus.
  middleX: number
  middleY: number
  // How far the plus has gone from where it rests.
  movedBy: number
  listWidth: number
}

interface GapStep {
  gapIndex: number
  rowCount: number
  direction: 'up' | 'down'
}

interface NamedRow {
  id: string
}

export interface LandingPlace {
  index: number
  // Null after the last row.
  rowBelowId: string | null
}

export const ROW_GAP = 8

// At the usual size, in a list on a narrow phone.
const MOST_LETTERS_ON_A_PHONE = 24
const USUAL_ROW_HEIGHT = 56
// Nearer than this to where it rests, the plus is only being put back.
const NEAR_HOME = 28
const AROUND_THE_LIST = 64

export function stackRows(heights: readonly number[]): RowPlace[] {
  const rowPlaces: RowPlace[] = []
  let nextTop = 0

  for (const height of heights) {
    rowPlaces.push({ top: nextTop, height })
    nextTop += height + ROW_GAP
  }

  return rowPlaces
}

export function hasVeryLongWord(label: string): boolean {
  return label.split(' ').some(function isVeryLong(word) {
    return word.length > MOST_LETTERS_ON_A_PHONE
  })
}

// The new row gets as much room as the others usually have.
export function pickGapHeight(rowPlaces: readonly RowPlace[]): number {
  if (rowPlaces.length == 0) {
    return USUAL_ROW_HEIGHT
  }

  const heightsInOrder = rowPlaces
    .map(function readHeight(rowPlace) {
      return rowPlace.height
    })
    .sort(function compareHeights(firstHeight, secondHeight) {
      return firstHeight - secondHeight
    })

  const middle = Math.floor(heightsInOrder.length / 2)

  return heightsInOrder[middle] ?? USUAL_ROW_HEIGHT
}

export function findGapTop(
  rowPlaces: readonly RowPlace[],
  gapIndex: number,
): number {
  const rowBelow = rowPlaces[gapIndex]

  if (rowBelow != null) {
    return rowBelow.top
  }

  const lastRow = rowPlaces.at(-1)

  if (lastRow == null) {
    return 0
  }

  return lastRow.top + lastRow.height + ROW_GAP
}

// The gap whose middle is closest to the plus. Null means that letting go here
// adds nothing.
export function findGapIndex(plus: CarriedPlus): number | null {
  const { rowPlaces, gapHeight, middleX, middleY, movedBy, listWidth } = plus
  const lastGapTop = findGapTop(rowPlaces, rowPlaces.length)
  const listBottom = lastGapTop + gapHeight

  const isBesideTheList =
    middleX < -AROUND_THE_LIST || middleX > listWidth + AROUND_THE_LIST
  const isPastTheList =
    middleY < -AROUND_THE_LIST || middleY > listBottom + AROUND_THE_LIST

  if (movedBy < NEAR_HOME || isBesideTheList || isPastTheList) {
    return null
  }

  let nearestGap = 0
  let smallestDistance = Number.POSITIVE_INFINITY

  for (const gapIndex of listGapIndexes(rowPlaces.length)) {
    const gapMiddle = findGapTop(rowPlaces, gapIndex) + gapHeight / 2
    const distance = Math.abs(gapMiddle - middleY)

    if (distance < smallestDistance) {
      smallestDistance = distance
      nearestGap = gapIndex
    }
  }

  return nearestGap
}

// While the plus sinks into its gap, the app may add or take away rows. The new
// row still goes above the row it was dropped above.
export function findLandingIndex(
  items: readonly NamedRow[],
  landing: LandingPlace,
): number {
  const { index, rowBelowId } = landing

  if (rowBelowId == null) {
    return items.length
  }

  const indexOfRowBelow = items.findIndex(function isRowBelow(item) {
    return item.id == rowBelowId
  })

  if (indexOfRowBelow == -1) {
    return Math.min(index, items.length)
  }

  return indexOfRowBelow
}

export function insertItem<Item>(
  items: readonly Item[],
  index: number,
  newItem: Item,
): Item[] {
  return [...items.slice(0, index), newItem, ...items.slice(index)]
}

export function stepGap({ gapIndex, rowCount, direction }: GapStep): number {
  if (direction == 'up') {
    return Math.max(gapIndex - 1, 0)
  }

  return Math.min(gapIndex + 1, rowCount)
}

// One place before each row, and one after the last.
function listGapIndexes(rowCount: number): number[] {
  return [...Array(rowCount + 1).keys()]
}
