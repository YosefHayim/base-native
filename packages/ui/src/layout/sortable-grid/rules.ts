import {
  listFreeIndexes,
  moveItem,
  type ReorderListItem,
  stepIndex,
} from '../../lists-and-tables/reorder-list/rules'

// What the first place is: two columns and rows with a sign, a sign only, or a
// place like any other.
export type GridCover = 'large' | 'badge' | 'none'

export type GridDirection = 'back' | 'forward' | 'up' | 'down'

// Counted in cells, from the corner where reading starts.
export interface GridCell {
  column: number
  row: number
  span: number
}

export interface GridPoint {
  x: number
  y: number
}

interface GridShape {
  count: number
  columns: number
  cover: GridCover
}

export interface GridMeasures {
  cellWidth: number
  cellHeight: number
  gap: number
}

interface GridRoom {
  width: number
  columns: number
  gap: number
  ratio: number
}

// In points. The middle, because a photo that changes its size grows from there.
export interface GridBox {
  middleX: number
  middleY: number
  width: number
  height: number
}

interface WantedCell {
  cells: readonly GridCell[]
  point: GridPoint
  currentIndex: number
}

interface GridStep {
  items: readonly ReorderListItem[]
  cells: readonly GridCell[]
  fromIndex: number
  direction: GridDirection
}

const COVER_SPAN = 2

// A sideways step counts more than one up or down, so the arrow for down stays
// in its column.
const SIDEWAYS_WEIGHT = 10

// The places belong to the order and never to a photo. So the finger decides
// between places that stand still, and nothing flickers.
export function placeCells({ count, columns, cover }: GridShape): GridCell[] {
  const cells: GridCell[] = []
  const hasCover = cover == 'large' && columns >= COVER_SPAN && count > 0
  let column = 0
  let row = 0

  if (hasCover) {
    cells.push({ column: 0, row: 0, span: COVER_SPAN })
    column = COVER_SPAN
  }

  while (cells.length < count) {
    if (column >= columns) {
      row += 1
      column = pickFirstColumn(row, hasCover)
      continue
    }

    cells.push({ column, row, span: 1 })
    column += 1
  }

  return cells
}

export function countRows(cells: readonly GridCell[]): number {
  let rowCount = 0

  for (const cell of cells) {
    rowCount = Math.max(rowCount, cell.row + cell.span)
  }

  return rowCount
}

export function measureCells({
  width,
  columns,
  gap,
  ratio,
}: GridRoom): GridMeasures {
  const cellWidth = (width - gap * (columns - 1)) / columns

  return { cellWidth, cellHeight: cellWidth / ratio, gap }
}

export function readBox(cell: GridCell, measures: GridMeasures): GridBox {
  const { cellWidth, cellHeight, gap } = measures
  const width = cell.span * cellWidth + (cell.span - 1) * gap
  const height = cell.span * cellHeight + (cell.span - 1) * gap

  return {
    middleX: cell.column * (cellWidth + gap) + width / 2,
    middleY: cell.row * (cellHeight + gap) + height / 2,
    width,
    height,
  }
}

export function countInCells(
  point: GridPoint,
  { cellWidth, cellHeight, gap }: GridMeasures,
): GridPoint {
  return { x: point.x / (cellWidth + gap), y: point.y / (cellHeight + gap) }
}

export function pickCellAt({ cells, point, currentIndex }: WantedCell): number {
  const currentCell = cells[currentIndex]
  let nearestIndex = currentIndex
  let smallestDistance = Number.POSITIVE_INFINITY

  if (currentCell != null) {
    smallestDistance = measureDistance(currentCell, point)
  }

  for (const [index, cell] of cells.entries()) {
    const distance = measureDistance(cell, point)

    if (distance < smallestDistance) {
      smallestDistance = distance
      nearestIndex = index
    }
  }

  return nearestIndex
}

// Where a photo lands that goes one place on, over photos that are fixed.
export function stepInGrid({
  items,
  cells,
  fromIndex,
  direction,
}: GridStep): number {
  switch (direction) {
    case 'back':
      return stepIndex(items, fromIndex, 'up')

    case 'forward':
      return stepIndex(items, fromIndex, 'down')
  }

  const fromCell = cells[fromIndex]

  if (fromCell == null) {
    return fromIndex
  }

  let nearestIndex = fromIndex
  let smallestDistance = Number.POSITIVE_INFINITY

  for (const index of listFreeIndexes(items)) {
    const cell = cells[index]

    if (cell == null || isBeyond(fromCell, cell, direction) == false) {
      continue
    }

    const sideways = measureGap(fromCell.column, cell)
    const upOrDown = Math.abs(cell.row - fromCell.row)
    const distance = sideways * SIDEWAYS_WEIGHT + upOrDown

    if (distance < smallestDistance) {
      smallestDistance = distance
      nearestIndex = index
    }
  }

  return nearestIndex
}

export function findLandingIndex(
  items: readonly ReorderListItem[],
  id: string,
  toIndex: number,
): number {
  const movedItems = moveItem({ items, id, toIndex })

  return movedItems.findIndex(function isMoved(item) {
    return item.id == id
  })
}

function pickFirstColumn(row: number, hasCover: boolean): number {
  if (hasCover && row < COVER_SPAN) {
    return COVER_SPAN
  }

  return 0
}

function isBeyond(from: GridCell, to: GridCell, direction: 'up' | 'down') {
  if (direction == 'up') {
    return to.row < from.row
  }

  return to.row >= from.row + from.span
}

// Nothing while the finger is over the cell.
function measureDistance(cell: GridCell, point: GridPoint): number {
  return Math.hypot(
    measureOutside(point.x, cell.column, cell.span),
    measureOutside(point.y, cell.row, cell.span),
  )
}

function measureOutside(place: number, start: number, length: number): number {
  return Math.max(start - place, place - start - length, 0)
}

function measureGap(column: number, cell: GridCell): number {
  const lastColumn = cell.column + cell.span - 1

  return Math.max(cell.column - column, column - lastColumn, 0)
}
