import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { ColumnHeading } from './data-table-heading'
import {
  DataTableRowLine,
  describeOnWeb,
  RowCheck,
  sharedFocusWish,
  type TableRowActions,
} from './data-table-row'
import {
  type ActiveCell,
  type DataTableLine,
  moveActiveCell,
  pickDrawnRows,
  readHeaderCheck,
} from './data-table-rules'
import {
  DataTableScroller,
  DataTableSlot,
  type TablePlace,
} from './data-table-scroller'
import {
  CHECK_COLUMN_WIDTH,
  type DataTableState,
  useDataTable,
} from './data-table-state'
import { OldRowsNotice, TableMessage, WaitingRows } from './data-table-states'
import { ListFooter } from './list-footer'
import { isNearTheEnd } from './list-footer-next-page'

interface DataTableGridProps {
  style?: StyleProp<ViewStyle>
}

interface TableKeys {
  key: string
  shiftKey?: boolean
  ctrlKey?: boolean
  metaKey?: boolean
}

const FIRST_HEADING: ActiveCell = { row: -1, column: 0 }

export function DataTableGrid({ style }: DataTableGridProps) {
  const looks = useLooks(describeLooks)
  const table = useDataTable()
  const { labels, rowHeight, mostHeight, shownColumns, isSelectable } = table
  const { lines } = table.shownPage

  const [active, setActive] = useState(FIRST_HEADING)
  const [place, setPlace] = useState<TablePlace>({
    scrolledDown: 0,
    visibleHeight: mostHeight ?? 0,
  })
  const focusWish = useRef(false)
  const checkColumns = Number(isSelectable)
  const columnCount = shownColumns.length + checkColumns
  const rowsWidth = countWidth(shownColumns, checkColumns)
  const drawnLines = listDrawnLines({ lines, place, active, table })
  const rowActions = useRowActions(table, setActive)
  const headerCheck = readHeaderCheck(table.shownIds, table.selected)

  const listKey = JSON.stringify([table.search, table.filters, table.sort])

  useMoreRows(place, listKey)

  // The same function every time, or every row would be drawn again.
  const takeFocusWish = useCallback(function takeWishOnce() {
    const isWanted = focusWish.current

    focusWish.current = false

    return isWanted
  }, [])

  function followPlace(nextPlace: TablePlace) {
    // Only a new row in sight draws the table again, not every point.
    const scrolledDown =
      Math.floor(nextPlace.scrolledDown / rowHeight) * rowHeight

    setPlace(function keepWhenSame(current) {
      if (
        current.scrolledDown == scrolledDown &&
        current.visibleHeight == nextPlace.visibleHeight
      ) {
        return current
      }

      return { scrolledDown, visibleHeight: nextPlace.visibleHeight }
    })
  }

  function handleKeyDown(event: KeyDownEvent) {
    const keys: TableKeys = event.nativeEvent
    const activeLine = lines[active.row]

    if (isPressedOnCell(event.nativeEvent) == false) {
      return
    }

    const nextActive = moveActiveCell({
      key: keys.key,
      isCommandHeld: keys.ctrlKey == true || keys.metaKey == true,
      active,
      rowCount: lines.length,
      columnCount,
      rowsPerScreen: Math.max(Math.floor(place.visibleHeight / rowHeight), 1),
      isRightToLeft: table.isRightToLeft,
    })

    if (nextActive != null) {
      event.preventDefault()
      moveTo(nextActive, keys.shiftKey == true)
      return
    }

    if (keys.key == 'Escape' && table.selectedIds.length > 0) {
      event.preventDefault()
      table.clearSelection()
      return
    }

    if (isSelectable && isSelectAllKey(keys)) {
      event.preventDefault()
      table.selectShown(true)
      return
    }

    if (keys.key == ' ' && isSelectable && activeLine != null) {
      // The space bar would also scroll the page.
      event.preventDefault()
      table.pressCheck(activeLine.id, keys.shiftKey == true)
      return
    }

    const isOnCheck = isSelectable && active.column == 0

    if (keys.key == 'Enter' && activeLine != null && isOnCheck == false) {
      table.openRow(activeLine.place)
    }
  }

  function moveTo(nextActive: ActiveCell, isSpan: boolean) {
    if (nextActive.row == active.row && nextActive.column == active.column) {
      return
    }

    const fromLine = lines[active.row]
    const toLine = lines[nextActive.row]
    const isOtherRow = nextActive.row != active.row

    focusWish.current = true
    setActive(nextActive)

    if (
      isSpan &&
      isSelectable &&
      isOtherRow &&
      fromLine != null &&
      toLine != null
    ) {
      table.extendSelection(fromLine.id, toLine.id)
    }
  }

  function measureTable(event: LayoutChangeEvent) {
    table.setTableWidth(event.nativeEvent.layout.width)
  }

  function checkEveryRow() {
    table.selectShown(headerCheck != true)
  }

  function focusHeaderCheck() {
    setActive(FIRST_HEADING)
  }

  const header = (
    <View
      style={looks.header}
      {...describeOnWeb({ 'aria-rowindex': 1, role: 'row' })}
    >
      {isSelectable && (
        <DataTableSlot
          grows={false}
          isPinned
          start={0}
          width={CHECK_COLUMN_WIDTH}
        >
          <View
            style={looks.headerCheck}
            {...describeOnWeb({ 'aria-colindex': 1, role: 'columnheader' })}
          >
            <RowCheck
              checked={headerCheck}
              isActive={active.row == -1 && active.column == 0}
              label={labels.selectShown}
              onFocus={focusHeaderCheck}
              onPress={checkEveryRow}
            />
          </View>
        </DataTableSlot>
      )}

      {shownColumns.map(function showHeading(column, columnPlace) {
        const columnIndex = columnPlace + checkColumns

        function followHeading() {
          setActive({ row: -1, column: columnIndex })
        }

        return (
          <ColumnHeading
            column={column}
            columnIndex={columnIndex}
            isActive={active.row == -1 && active.column == columnIndex}
            key={column.id}
            onFocus={followHeading}
          />
        )
      })}
    </View>
  )

  const rows = drawnLines.map(function showLine({ line, index }) {
    let activeColumn = null

    if (active.row == index) {
      activeColumn = active.column
    }

    return (
      <DataTableRowLine
        actions={rowActions}
        activeColumn={activeColumn}
        canOpen={table.canOpenRow}
        columns={shownColumns}
        index={index}
        isChosen={table.selected.has(line.id)}
        isSelectable={isSelectable}
        key={line.id}
        line={line}
        rowHeight={rowHeight}
        rowNumber={Math.max(table.shownPage.from, 1) + index + 1}
        selectLabel={labels.selectRow}
      />
    )
  })

  const isWaiting = table.view == 'loading'
  let shownRows: ReactNode = rows
  let rowsHeight = lines.length * rowHeight

  if (isWaiting) {
    shownRows = <WaitingRows />
    rowsHeight = readWaitingHeight(table)
  }

  let spokenWait = ''

  if (table.status == 'loading') {
    spokenWait = labels.loading
  }

  return (
    <sharedFocusWish.Provider value={takeFocusWish}>
      {table.status == 'error' && table.view == 'rows' && <OldRowsNotice />}

      <View
        onKeyDown={handleKeyDown}
        onLayout={measureTable}
        style={[looks.frame, style]}
        {...describeOnWeb({
          'aria-busy': table.status == 'loading',
          'aria-colcount': columnCount,
          'aria-label': table.label,
          'aria-multiselectable': isSelectable || undefined,
          'aria-rowcount': table.knownCount + 1,
          role: 'grid',
        })}
      >
        <DataTableScroller
          after={<AfterRows />}
          header={header}
          headerHeight={HEADER_HEIGHT}
          // A new page begins at its top.
          key={table.shownPage.page}
          listKey={listKey}
          mostHeight={mostHeight}
          onPlaceChange={followPlace}
          pinnedWidth={countPinnedWidth(shownColumns, checkColumns)}
          rows={
            <View
              style={[
                looks.rows,
                table.status == 'loading' && isWaiting == false && looks.busy,
              ]}
            >
              {shownRows}
            </View>
          }
          rowsHeight={rowsHeight}
          rowsWidth={rowsWidth}
        />

        <Announcement words={spokenWait} />
      </View>
    </sharedFocusWish.Provider>
  )
}

function AfterRows() {
  const { view, moreStatus, onLoadMore, onRetry, labels } = useDataTable()

  switch (view) {
    case 'loading':
      return null

    case 'error':
    case 'empty':
    case 'no-match':
      return <TableMessage view={view} />

    case 'rows':
      if (moreStatus == null || onLoadMore == null) {
        return null
      }

      return (
        <ListFooter
          automatic
          entrance="none"
          loadingLabel={labels.loadingMore}
          onLoadMore={onLoadMore}
          onRetry={onRetry ?? onLoadMore}
          retryLabel={labels.tryAgain}
          status={moreStatus}
        />
      )
  }
}

interface LinesInSight {
  lines: readonly DataTableLine[]
  place: TablePlace
  active: ActiveCell
  table: DataTableState
}

interface DrawnLine {
  line: DataTableLine
  index: number
}

function listDrawnLines({
  lines,
  place,
  active,
  table,
}: LinesInSight): readonly DrawnLine[] {
  const placedLines = lines.map(function toPlaced(line, index) {
    return { line, index }
  })

  if (table.mostHeight == null) {
    return placedLines
  }

  const drawn = pickDrawnRows({
    ...place,
    rowHeight: table.rowHeight,
    rowCount: lines.length,
  })

  return placedLines.filter(function isDrawn({ index }) {
    // The row with the focus stays, or the keyboard would lose its place.
    return (index >= drawn.first && index < drawn.end) || index == active.row
  })
}

// The same functions for as long as the table lives, so a row that did not
// change is not drawn again.
function useRowActions(
  table: DataTableState,
  setActive: (active: ActiveCell) => void,
): TableRowActions {
  const latestTable = useRef(table)

  useLayoutEffect(function keepLatest() {
    latestTable.current = table
  })

  const [rowActions] = useState(function createRowActions(): TableRowActions {
    return {
      onCheck(rowId, isSpan) {
        if (latestTable.current.isSelectable) {
          latestTable.current.pressCheck(rowId, isSpan)
        }
      },
      onOpen(place) {
        latestTable.current.openRow(place)
      },
      onFocusCell(row, column) {
        setActive({ row, column })
      },
    }
  })

  return rowActions
}

// Asks for the next rows shortly before the end, once for each length of the
// list. A new sort, search or filter is a new list, also when it is as long.
function useMoreRows(place: TablePlace, listKey: string) {
  const table = useDataTable()
  const { moreStatus, onLoadMore, rowHeight, status, view } = table
  const askedAtCount = useRef(-1)
  const askedListKey = useRef(listKey)
  const rowCount = table.allLines.length
  const rowsHeight = table.matchingLines.length * rowHeight

  useEffect(
    function askNearTheEnd() {
      // Until the table is back at its top, the place is that of the old list.
      if (askedListKey.current != listKey && place.scrolledDown <= 0) {
        askedListKey.current = listKey
        askedAtCount.current = -1
      }

      const isFree =
        moreStatus == 'idle' &&
        status == 'ready' &&
        view == 'rows' &&
        askedAtCount.current != rowCount

      if (isFree == false) {
        return
      }

      const isNear = isNearTheEnd({
        ...place,
        contentHeight: rowsHeight,
        distance: DISTANCE_BEFORE_THE_END,
      })

      if (isNear) {
        askedAtCount.current = rowCount
        onLoadMore?.()
      }
    },
    [
      listKey,
      moreStatus,
      onLoadMore,
      place,
      rowCount,
      rowsHeight,
      status,
      view,
    ],
  )
}

function isSelectAllKey({ key, ctrlKey, metaKey }: TableKeys): boolean {
  return key.toLowerCase() == 'a' && (ctrlKey == true || metaKey == true)
}

// A button or a field inside a cell keeps its own keys.
function isPressedOnCell(press: object): boolean {
  if ('target' in press == false) {
    return true
  }

  const { target } = press

  if (
    typeof target != 'object' ||
    target == null ||
    'getAttribute' in target == false ||
    typeof target.getAttribute != 'function'
  ) {
    return true
  }

  const role: unknown = target.getAttribute('role')

  return role == 'gridcell' || role == 'checkbox' || isHeadingButton(target)
}

function isHeadingButton(target: object): boolean {
  if ('closest' in target == false || typeof target.closest != 'function') {
    return false
  }

  return target.closest('[role="columnheader"]') != null
}

function countWidth(
  columns: DataTableState['shownColumns'],
  checkColumns: number,
): number {
  let width = checkColumns * CHECK_COLUMN_WIDTH

  for (const column of columns) {
    width += column.width
  }

  return width
}

function countPinnedWidth(
  columns: DataTableState['shownColumns'],
  checkColumns: number,
): number {
  const pinnedColumns = columns.filter(function isPinned(column) {
    return column.isPinned
  })

  return countWidth(pinnedColumns, checkColumns)
}

function readWaitingHeight({ rowHeight, pageSize }: DataTableState): number {
  return Math.min(pageSize ?? WAITING_ROWS, WAITING_ROWS) * rowHeight
}

const HEADER_HEIGHT = 44
const WAITING_ROWS = 8
const DISTANCE_BEFORE_THE_END = 300

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    header: {
      height: HEADER_HEIGHT,
      flexDirection: 'row',
      alignItems: 'stretch',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: design.border,
      backgroundColor: design.sidebar,
    },
    headerCheck: {
      flex: 1,
      backgroundColor: design.sidebar,
    },
    rows: {
      height: '100%',
    },
    busy: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

prepareLooks(describeLooks)
