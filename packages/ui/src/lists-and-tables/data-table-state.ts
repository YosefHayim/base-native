import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Dimensions, Platform } from 'react-native'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { IconName } from '../icons/icon'
import {
  addIds,
  changeFilter,
  clampColumnWidth,
  clampPage,
  countPages,
  type DataTableCell,
  type DataTableFilter,
  type DataTableLine,
  type DataTablePage,
  type DataTableSort,
  type DataTableValue,
  filterLines,
  pickNextSort,
  pickPage,
  removeIds,
  selectSpan,
  sortLines,
  toggleRow,
  writeDayInWords,
} from './data-table-rules'
import { type DataTableWords, englishDataTableWords } from './data-table-words'
import type { ListFooterStatus } from './list-footer-next-page'

// A date is written as 2027-05-01, with or without a time behind it.
export type DataTableColumnKind = 'text' | 'number' | 'date' | 'choice'

export type DataTableSize = 'sm' | 'md' | 'lg'

export type DataTableStatus = 'ready' | 'loading' | 'error'

export type ColumnWidths = Readonly<Record<string, number>>

export interface DataTableRow {
  id: string
}

export interface DataTableColumn<Row extends DataTableRow> {
  id: Extract<keyof Row, string>
  heading: string
  kind?: DataTableColumnKind
  width?: number
  pinned?: boolean
  sortable?: boolean
  filterable?: boolean
  choices?: readonly string[]
  formatValue?: (value: string | number) => string
  renderCell?: (row: Row) => ReactNode
}

export interface DataTableAction {
  id: string
  label: string
  icon: IconName
  variant?: 'default' | 'destructive'
  disabled?: boolean
  onPress: (selectedIds: readonly string[]) => void
}

export interface DataTableQuestion {
  sort: DataTableSort | null
  search: string
  filters: readonly DataTableFilter[]
  // Counted from 1.
  page: number
}

export interface DataTableSettings<Row extends DataTableRow> {
  label: string
  columns: readonly DataTableColumn<Row>[]
  rows: readonly Row[]
  sort?: DataTableSort | null
  defaultSort?: DataTableSort | null
  onSortChange?: (sort: DataTableSort) => void
  showSearch?: boolean
  search?: string
  defaultSearch?: string
  onSearchChange?: (search: string) => void
  filters?: readonly DataTableFilter[]
  defaultFilters?: readonly DataTableFilter[]
  onFiltersChange?: (filters: readonly DataTableFilter[]) => void
  selectable?: boolean
  selectedIds?: readonly string[]
  defaultSelectedIds?: readonly string[]
  onSelectedIdsChange?: (selectedIds: readonly string[]) => void
  actions?: readonly DataTableAction[]
  hiddenColumnIds?: readonly string[]
  defaultHiddenColumnIds?: readonly string[]
  onHiddenColumnIdsChange?: (hiddenColumnIds: readonly string[]) => void
  columnWidths?: ColumnWidths
  defaultColumnWidths?: ColumnWidths
  onColumnWidthsChange?: (columnWidths: ColumnWidths) => void
  pageSize?: number
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  // With it the rows arrive sorted, filtered and cut into pages. Every change
  // asks once, with everything the server has to know.
  onAskServer?: (question: DataTableQuestion) => void
  rowCount?: number
  status?: DataTableStatus
  onRetry?: () => void
  moreStatus?: ListFooterStatus
  onLoadMore?: () => void
  onRowPress?: (row: Row) => void
  size?: DataTableSize
  height?: number
  empty?: ReactNode
  words?: SomeWords<DataTableWords>
}

export interface PreparedColumn {
  id: string
  heading: string
  kind: DataTableColumnKind
  isPinned: boolean
  isSortable: boolean
  isFilterable: boolean
  choices: readonly string[] | undefined
  formatValue: ((value: string | number) => string) | undefined
  showCell: ((place: number) => ReactNode) | null
}

export interface ShownColumn extends PreparedColumn {
  width: number
  // Takes its share of the room that is left.
  grows: boolean
  // Where a pinned column stands, measured from the start of the table.
  start: number
  isLastPinned: boolean
  // A long name takes a second line on a phone instead of being cut.
  mostLines: number
}

type DataTableView = 'rows' | 'loading' | 'error' | 'empty' | 'no-match'

export type DataTableState = ReturnType<typeof useDataTableState>

const ROW_HEIGHTS = { sm: 36, md: 44, lg: 56 }

// Cuts the tenth row in half, which says that more follow.
const USUAL_HEIGHT = 462

const COLUMN_WIDTHS = { text: 184, number: 128, date: 136, choice: 136 }

// Below this the table is a phone's, and pinned columns make room for others.
const NARROW_TABLE = 480
const WIDEST_PINNED_SHARE = 0.44

export const CHECK_COLUMN_WIDTH = 44

const NOTHING_CHOSEN: readonly string[] = []
const NO_FILTERS: readonly DataTableFilter[] = []
const STARTING_WIDTHS: ColumnWidths = {}

export function useDataTableState<Row extends DataTableRow>(
  settings: DataTableSettings<Row>,
) {
  const {
    columns,
    rows,
    onAskServer,
    pageSize,
    status = 'ready',
    selectable: isSelectable = false,
    size = 'md',
    onRowPress,
  } = settings

  const isSortedElsewhere = onAskServer != null

  // A page stands there whole. Endless rows scroll inside the table.
  let mostHeight = settings.height ?? null

  if (mostHeight == null && pageSize == null) {
    mostHeight = USUAL_HEIGHT
  }

  const isRightToLeft = useRightToLeft()
  const locale = useLocale()
  const words = useWords('dataTable', englishDataTableWords, settings.words)

  const [sort, setSort] = useHeld(
    settings.sort,
    settings.defaultSort ?? null,
    settings.onSortChange,
  )
  const [search, setSearch] = useHeld(
    settings.search,
    settings.defaultSearch ?? '',
    settings.onSearchChange,
  )
  const [filters, setFilters] = useHeld(
    settings.filters,
    settings.defaultFilters ?? NO_FILTERS,
    settings.onFiltersChange,
  )
  const [selectedIds, setSelectedIds] = useHeld(
    settings.selectedIds,
    settings.defaultSelectedIds ?? NOTHING_CHOSEN,
    settings.onSelectedIdsChange,
  )
  const [hiddenColumnIds, setHiddenColumnIds] = useHeld(
    settings.hiddenColumnIds,
    settings.defaultHiddenColumnIds ?? NOTHING_CHOSEN,
    settings.onHiddenColumnIdsChange,
  )
  const [columnWidths, setColumnWidths] = useHeld(
    settings.columnWidths,
    settings.defaultColumnWidths ?? STARTING_WIDTHS,
    settings.onColumnWidthsChange,
  )
  const [page, setPage] = useHeld(
    settings.page,
    settings.defaultPage ?? 1,
    settings.onPageChange,
  )

  const [tableWidth, setTableWidth] = useState(guessTableWidth)

  // Where a span with shift begins.
  const lastPressedId = useRef<string | null>(null)
  const measuredWidths = useRef(new Map<string, number>())

  const preparedColumns = useMemo(
    function prepareColumns() {
      return columns.map(function toPreparedColumn(column) {
        return prepareColumn(column, rows)
      })
    },
    [columns, rows],
  )

  const allLines = useMemo(
    function prepareLines() {
      const days = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })

      return rows.map(function toLine(row, place) {
        return prepareLine({ row, place, columns, days })
      })
    },
    [columns, locale, rows],
  )

  const matchingLines = useMemo(
    function findAndSort() {
      if (isSortedElsewhere) {
        return allLines
      }

      return sortLines(filterLines(allLines, { filters, search }), sort)
    },
    [allLines, filters, isSortedElsewhere, search, sort],
  )

  const knownCount = settings.rowCount ?? matchingLines.length

  const shownPage = useMemo(
    function pickShownPage(): DataTablePage {
      if (pageSize == null) {
        return createWholePage(matchingLines)
      }

      if (isSortedElsewhere) {
        return describeServerPage({
          lines: matchingLines,
          page,
          pageSize,
          rowCount: knownCount,
        })
      }

      return pickPage(matchingLines, { page, pageSize })
    },
    [isSortedElsewhere, knownCount, matchingLines, page, pageSize],
  )

  const selected = useMemo(
    function readSelected() {
      return new Set(selectedIds)
    },
    [selectedIds],
  )

  const shownIds = useMemo(
    function listShownIds() {
      return shownPage.lines.map(readId)
    },
    [shownPage],
  )

  const isNarrow = tableWidth > 0 && tableWidth < NARROW_TABLE
  let widestPinned: number | null = null

  if (isNarrow) {
    widestPinned = Math.round(tableWidth * WIDEST_PINNED_SHARE)
  }

  const shownColumns = useMemo(
    function arrangeColumns() {
      return arrangeShownColumns({
        columns: preparedColumns,
        widthsFromTheApp: readStartingWidths(columns),
        columnWidths,
        hiddenColumnIds,
        widestPinned,
        checkWidth: Number(isSelectable) * CHECK_COLUMN_WIDTH,
      })
    },
    [
      columnWidths,
      columns,
      hiddenColumnIds,
      isSelectable,
      preparedColumns,
      widestPinned,
    ],
  )

  const isFiltered = filters.length > 0 || search.trim() != ''

  // A new sort, search or filter starts at the first page. All of it goes to the
  // server together, so a new sort is never followed by the old one.
  function ask(change: Partial<DataTableQuestion>) {
    const question = { sort, search, filters, page: 1, ...change }

    if (question.page != page) {
      setPage(question.page)
    }

    onAskServer?.(question)
  }

  function turnToPage(nextPage: number) {
    ask({ page: nextPage })
  }

  function sortBy(columnId: string) {
    const nextSort = pickNextSort(sort, columnId)

    setSort(nextSort)
    ask({ sort: nextSort })
  }

  function searchFor(nextSearch: string) {
    setSearch(nextSearch)
    ask({ search: nextSearch })
  }

  function changeFilters(nextFilters: readonly DataTableFilter[]) {
    setFilters(nextFilters)
    ask({ filters: nextFilters })
  }

  function putFilter(filter: DataTableFilter) {
    changeFilters(changeFilter(filters, filter))
  }

  function removeFilter(columnId: string) {
    changeFilters(
      filters.filter(function isOtherColumn(filter) {
        return filter.columnId != columnId
      }),
    )
  }

  function clearFilters() {
    setFilters([])
    setSearch('')
    ask({ filters: [], search: '' })
  }

  function pressCheck(rowId: string, isSpan: boolean) {
    if (isSpan) {
      setSelectedIds(
        selectSpan({
          selectedIds,
          shownIds,
          fromId: lastPressedId.current,
          toId: rowId,
        }),
      )
    }

    if (isSpan == false) {
      setSelectedIds(toggleRow(selectedIds, rowId))
    }

    lastPressedId.current = rowId
  }

  function extendSelection(fromId: string, toId: string) {
    lastPressedId.current = toId
    setSelectedIds(addIds(selectedIds, [fromId, toId]))
  }

  function selectShown(isChosen: boolean) {
    if (isChosen) {
      setSelectedIds(addIds(selectedIds, shownIds))
      return
    }

    setSelectedIds(removeIds(selectedIds, shownIds))
  }

  function selectMatching() {
    setSelectedIds(addIds(selectedIds, matchingLines.map(readId)))
  }

  function clearSelection() {
    lastPressedId.current = null
    setSelectedIds([])
  }

  function showColumn(columnId: string, isShown: boolean) {
    if (isShown) {
      setHiddenColumnIds(removeIds(hiddenColumnIds, [columnId]))
      return
    }

    // A table without any column could not be brought back from its headings.
    if (shownColumns.length > 1) {
      setHiddenColumnIds(addIds(hiddenColumnIds, [columnId]))
    }
  }

  function measureColumn(columnId: string, width: number) {
    measuredWidths.current.set(columnId, Math.round(width))
  }

  function readColumnWidth(column: ShownColumn): number {
    return measuredWidths.current.get(column.id) ?? column.width
  }

  // The first change settles the others at the width they have now. If they went
  // on sharing the room, the edge would run away from the finger.
  function resizeColumn(columnId: string, width: number) {
    const settledWidths: Record<string, number> = { ...columnWidths }

    for (const column of shownColumns.slice(0, -1)) {
      settledWidths[column.id] ??= readColumnWidth(column)
    }

    settledWidths[columnId] = clampColumnWidth(width)
    setColumnWidths(settledWidths)
  }

  function openRow(place: number) {
    const row = rows[place]

    if (row != null) {
      onRowPress?.(row)
    }
  }

  return {
    label: settings.label,
    words,
    locale,
    isRightToLeft,
    status,
    view: pickView({
      status,
      lineCount: shownPage.lines.length,
      isFiltered,
    }),
    empty: settings.empty,
    onRetry: settings.onRetry,
    moreStatus: settings.moreStatus,
    onLoadMore: settings.onLoadMore,
    size,
    rowHeight: ROW_HEIGHTS[size],
    mostHeight,
    isPaged: pageSize != null,
    pageSize,
    showSearch: settings.showSearch ?? true,
    actions: settings.actions,
    isSelectable,
    canOpenRow: onRowPress != null,
    allLines,
    matchingLines,
    knownCount,
    shownPage,
    shownIds,
    preparedColumns,
    shownColumns,
    isNarrow,
    sort,
    search,
    filters,
    isFiltered,
    selectedIds,
    selected,
    hiddenColumnIds,
    setTableWidth,
    isSortedElsewhere,
    turnToPage,
    sortBy,
    searchFor,
    putFilter,
    removeFilter,
    clearFilters,
    pressCheck,
    selectShown,
    selectMatching,
    clearSelection,
    extendSelection,
    showColumn,
    measureColumn,
    readColumnWidth,
    resizeColumn,
    openRow,
  }
}

// A phone would show the wide table for a moment before it is measured. In a
// browser the first picture comes from the server, which knows no width.
function guessTableWidth(): number {
  if (Platform.OS == 'web') {
    return 0
  }

  return Dimensions.get('window').width
}

// The app holds the value when it passes one. Otherwise the table does.
function useHeld<Value>(
  passed: Value | undefined,
  starting: Value,
  onChange: ((value: NonNullable<Value>) => void) | undefined,
): [Value, (value: NonNullable<Value>) => void] {
  const [stored, setStored] = useState(starting)
  let shown = stored

  if (passed !== undefined) {
    shown = passed
  }

  function change(value: NonNullable<Value>) {
    setStored(value)
    onChange?.(value)
  }

  return [shown, change]
}

interface PreparedRow<Row extends DataTableRow> {
  row: Row
  place: number
  columns: readonly DataTableColumn<Row>[]
  days: Intl.DateTimeFormat
}

function prepareLine<Row extends DataTableRow>({
  row,
  place,
  columns,
  days,
}: PreparedRow<Row>): DataTableLine {
  const cells = new Map<string, DataTableCell>()

  for (const column of columns) {
    const value = toValue(row[column.id])

    cells.set(column.id, {
      value,
      label: writeValue(value, column, days),
    })
  }

  return { id: row.id, place, cells }
}

function toValue(value: unknown): DataTableValue {
  if (typeof value == 'string' && value != '') {
    return value
  }

  if (typeof value == 'number' && Number.isNaN(value) == false) {
    return value
  }

  if (typeof value == 'boolean') {
    return String(value)
  }

  return null
}

function writeValue<Row extends DataTableRow>(
  value: DataTableValue,
  { kind, formatValue }: DataTableColumn<Row>,
  days: Intl.DateTimeFormat,
): string {
  if (value == null) {
    return ''
  }

  if (formatValue != null) {
    return formatValue(value)
  }

  if (kind == 'date' && typeof value == 'string') {
    return writeDayInWords(value, days)
  }

  return String(value)
}

function prepareColumn<Row extends DataTableRow>(
  column: DataTableColumn<Row>,
  rows: readonly Row[],
): PreparedColumn {
  const { renderCell } = column

  function showOwnCell(place: number) {
    const row = rows[place]

    if (row == null) {
      return null
    }

    return renderCell?.(row)
  }

  let showCell: PreparedColumn['showCell'] = null

  if (renderCell != null) {
    showCell = showOwnCell
  }

  return {
    id: column.id,
    heading: column.heading,
    kind: column.kind ?? 'text',
    isPinned: column.pinned == true,
    isSortable: column.sortable != false,
    isFilterable: column.filterable != false,
    choices: column.choices,
    formatValue: column.formatValue,
    showCell,
  }
}

function readStartingWidths<Row extends DataTableRow>(
  columns: readonly DataTableColumn<Row>[],
): ReadonlyMap<string, number> {
  return new Map(
    columns.map(function toWidth({ id, kind = 'text', width }) {
      return [id, width ?? COLUMN_WIDTHS[kind]]
    }),
  )
}

interface ColumnArrangement {
  columns: readonly PreparedColumn[]
  widthsFromTheApp: ReadonlyMap<string, number>
  columnWidths: ColumnWidths
  hiddenColumnIds: readonly string[]
  // Null on a wide table, where a pinned column keeps its width.
  widestPinned: number | null
  checkWidth: number
}

// Pinned columns come first. After somebody changed a width, every column keeps
// its own and the last one fills the room, so an edge follows the finger.
function arrangeShownColumns({
  columns,
  widthsFromTheApp,
  columnWidths,
  hiddenColumnIds,
  widestPinned,
  checkWidth,
}: ColumnArrangement): readonly ShownColumn[] {
  const visibleColumns = columns.filter(function isVisible(column) {
    return hiddenColumnIds.includes(column.id) == false
  })

  const pinnedColumns = visibleColumns.filter(isPinnedColumn)

  const otherColumns = visibleColumns.filter(function isLoose(column) {
    return column.isPinned == false
  })

  const orderedColumns = [...pinnedColumns, ...otherColumns]
  const hasChangedWidth = Object.keys(columnWidths).length > 0
  const isNarrow = widestPinned != null
  let pinnedCount = pinnedColumns.length
  let start = checkWidth

  // On a phone two columns that stay would leave no room for the others.
  if (isNarrow) {
    pinnedCount = Math.min(pinnedCount, 1)
  }

  return orderedColumns.map(function placeColumn(column, index) {
    const ownWidth = columnWidths[column.id]
    const isPinned = index < pinnedCount
    let width = ownWidth ?? widthsFromTheApp.get(column.id) ?? 0

    if (isNarrow && isPinned && ownWidth == null) {
      width = Math.min(width, widestPinned)
    }

    const isLast = index == orderedColumns.length - 1
    let mostLines = 1

    if (isNarrow && isPinned) {
      mostLines = 2
    }

    const shownColumn = {
      ...column,
      width,
      mostLines,
      grows: isLast || (hasChangedWidth == false && isNarrow == false),
      start,
      isPinned,
      isLastPinned: index == pinnedCount - 1,
    }

    start += width

    return shownColumn
  })
}

function isPinnedColumn(column: PreparedColumn): boolean {
  return column.isPinned
}

interface ViewFacts {
  status: DataTableStatus
  lineCount: number
  isFiltered: boolean
}

function pickView({ status, lineCount, isFiltered }: ViewFacts): DataTableView {
  if (lineCount > 0) {
    return 'rows'
  }

  if (status != 'ready') {
    return status
  }

  if (isFiltered) {
    return 'no-match'
  }

  return 'empty'
}

function createWholePage(lines: readonly DataTableLine[]): DataTablePage {
  return {
    lines,
    page: 1,
    pageCount: 1,
    from: Math.min(lines.length, 1),
    to: lines.length,
  }
}

interface ServerPage {
  lines: readonly DataTableLine[]
  page: number
  pageSize: number
  rowCount: number
}

function describeServerPage({
  lines,
  page,
  pageSize,
  rowCount,
}: ServerPage): DataTablePage {
  const pageCount = countPages(rowCount, pageSize)
  const shownPage = clampPage(page, pageCount)
  const from = Math.max((shownPage - 1) * pageSize + 1, 0)

  return {
    lines,
    page: shownPage,
    pageCount,
    from,
    to: Math.min(from + pageSize - 1, rowCount),
  }
}

export function readId(line: DataTableLine): string {
  return line.id
}

export const SharedDataTable = createContext<DataTableState | null>(null)

export function useDataTable(): DataTableState {
  const state = useContext(SharedDataTable)

  if (state == null) {
    throw new Error('Put this part inside a DataTable')
  }

  return state
}
