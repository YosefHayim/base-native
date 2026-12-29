export type MasonryColumns = number | { minWidth: number }

interface ColumnQuestion {
  columns: MasonryColumns
  width: number
  gap: number
}

export function readColumnCount({ columns, width, gap }: ColumnQuestion) {
  if (typeof columns == 'number') {
    return Math.max(1, Math.floor(columns))
  }

  const fittingColumns = Math.floor((width + gap) / (columns.minWidth + gap))

  return Math.max(1, fittingColumns)
}

export interface Block {
  id: string
  height: number
}

export interface Place {
  id: string
  x: number
  y: number
  height: number
}

interface Grid {
  columnCount: number
  columnWidth: number
  gap: number
}

// Each block goes to the column with the most room, in the order given, so
// blocks added at the end never move the ones before them.
export function placeBlocks(blocks: readonly Block[], grid: Grid) {
  const columnEnds: number[] = new Array(grid.columnCount).fill(0)

  const places: Place[] = blocks.map(function placeOne(block) {
    const lowestEnd = Math.min(...columnEnds)
    const column = columnEnds.indexOf(lowestEnd)

    columnEnds[column] = lowestEnd + block.height + grid.gap

    return {
      id: block.id,
      x: column * (grid.columnWidth + grid.gap),
      y: lowestEnd,
      height: block.height,
    }
  })

  const tallestEnd = Math.max(...columnEnds)

  return { places, height: Math.max(0, tallestEnd - grid.gap) }
}

interface Window {
  scrolledBy: number
  windowHeight: number
}

// Near means within one window above or below the one that shows.
export function isNearWindow(place: Place, window: Window) {
  const nearTop = window.scrolledBy - window.windowHeight
  const nearBottom = window.scrolledBy + window.windowHeight * 2

  return place.y < nearBottom && place.y + place.height > nearTop
}
