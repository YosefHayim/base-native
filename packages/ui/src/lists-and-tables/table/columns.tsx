import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

// Rows with the same number of cells share their columns. A total with two
// cells under a table with three stands on its own, as in a browser.
interface CellPlace {
  cellCount: number
  place: number
}

export interface TableColumn extends CellPlace {
  // As wide as its widest words.
  widestCell: number
  // The part it takes of the room that is left. 0 keeps its width.
  share: number
}

interface SharedColumns {
  columns: readonly TableColumn[]
  tableWidth: number
  growTo: (cell: TableColumn) => void
}

const NARROWEST_COLUMN = 72

// Two measures of the same words can differ by a part of a point.
const SAME_WIDTH = 0.5

const SharedColumnsContext = createContext<SharedColumns>({
  columns: [],
  tableWidth: 0,
  growTo: function ignoreCell() {},
})

const CellPlaceContext = createContext<CellPlace | null>(null)

export function widenColumn(
  columns: readonly TableColumn[],
  cell: TableColumn,
): readonly TableColumn[] {
  const column = findColumn(columns, cell)

  if (column == null) {
    return [...columns, cell]
  }

  if (cell.widestCell <= column.widestCell) {
    return columns
  }

  return columns.map(function widen(other) {
    if (other == column) {
      return { ...column, widestCell: cell.widestCell }
    }

    return other
  })
}

function findColumn(
  columns: readonly TableColumn[],
  { cellCount, place }: CellPlace,
) {
  return columns.find(function isSameColumn(column) {
    return column.cellCount == cellCount && column.place == place
  })
}

// Columns take the room that is left by their share. Without any room left, the
// table is wider than its place and scrolls.
export function readColumnWidth(
  columns: readonly TableColumn[],
  tableWidth: number,
  column: TableColumn,
): number {
  const rowWidths = columns.map(function readRowWidth({ cellCount }) {
    return addWidestCells(columns, cellCount)
  })
  const fullWidth = Math.max(tableWidth, ...rowWidths)
  const freeWidth = fullWidth - addWidestCells(columns, column.cellCount)

  let shares = 0

  for (const { cellCount, share } of columns) {
    if (cellCount == column.cellCount) {
      shares += share
    }
  }

  if (shares == 0) {
    return column.widestCell
  }

  return column.widestCell + (freeWidth * column.share) / shares
}

function addWidestCells(columns: readonly TableColumn[], cellCount: number) {
  let rowWidth = 0

  for (const column of columns) {
    if (column.cellCount == cellCount) {
      rowWidth += column.widestCell
    }
  }

  return rowWidth
}

interface TableColumnsProps {
  tableWidth: number
  children: ReactNode
}

// On a phone every row is laid out on its own and knows nothing of the others.
// So the cells tell the table how wide they are, and get one width per column.
export function TableColumns({ tableWidth, children }: TableColumnsProps) {
  const [columns, setColumns] = useState<readonly TableColumn[]>([])

  function growTo(cell: TableColumn) {
    setColumns(function widen(latestColumns) {
      return widenColumn(latestColumns, cell)
    })
  }

  return (
    <SharedColumnsContext value={{ columns, tableWidth, growTo }}>
      {children}
    </SharedColumnsContext>
  )
}

// A browser lines the columns up itself.
export function placeCells(cells: ReactNode): ReactNode {
  if (Platform.OS == 'web') {
    return cells
  }

  const shownCells = Children.toArray(cells)
  const cellCount = shownCells.length

  return Children.map(shownCells, function placeCell(cell, place) {
    return (
      <CellPlaceContext value={{ cellCount, place }}>{cell}</CellPlaceContext>
    )
  })
}

export function useTableColumn(style: StyleProp<ViewStyle>) {
  const { columns, tableWidth, growTo } = useContext(SharedColumnsContext)
  const place = useContext(CellPlaceContext)

  if (place == null) {
    return { columnLook: null, measureCell: undefined }
  }

  const { width, minWidth, flex, flexGrow } = StyleSheet.flatten(style) ?? {}
  const column = findColumn(columns, place)
  let columnWidth = 0
  let share = flexGrow ?? flex ?? 1

  if (width != null) {
    share = 0
  }

  if (column != null) {
    columnWidth = readColumnWidth(columns, tableWidth, column)
  }

  const cell = { ...place, share }

  function measureCell(event: LayoutChangeEvent) {
    const cellWidth = event.nativeEvent.layout.width

    if (column == null || cellWidth > columnWidth + SAME_WIDTH) {
      growTo({ ...cell, widestCell: cellWidth })
    }
  }

  // A column the app gave a width keeps it.
  if (width != null) {
    return { columnLook: null, measureCell }
  }

  let narrowest = NARROWEST_COLUMN

  if (typeof minWidth == 'number') {
    narrowest = Math.max(minWidth, NARROWEST_COLUMN)
  }

  const columnLook: ViewStyle = {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
    minWidth: Math.max(columnWidth, narrowest),
  }

  return { columnLook, measureCell }
}
