import { keepBetween } from '../../device/keep-between'

export type DataTableValue = string | number | null

export type SortDirection = 'ascending' | 'descending'

export interface DataTableSort {
  columnId: string
  direction: SortDirection
}

export interface DataTableTextFilter {
  kind: 'text'
  columnId: string
  text: string
}

export interface DataTableRangeFilter {
  kind: 'range'
  columnId: string
  least: number | null
  most: number | null
}

// Both days count too. A day is written as 2027-05-01.
export interface DataTableDateFilter {
  kind: 'dates'
  columnId: string
  earliest: string | null
  latest: string | null
}

export interface DataTableChoiceFilter {
  kind: 'choices'
  columnId: string
  choices: readonly string[]
}

export type DataTableFilter =
  | DataTableTextFilter
  | DataTableRangeFilter
  | DataTableDateFilter
  | DataTableChoiceFilter

export interface DataTableCell {
  value: DataTableValue
  // What people read, such as $1,240.00 for 1240.
  label: string
}

export interface DataTableLine {
  id: string
  // Where the row stands in the rows the app gave.
  place: number
  cells: ReadonlyMap<string, DataTableCell>
}

interface LineSearch {
  filters: readonly DataTableFilter[]
  search: string
}

interface PageChoice {
  page: number
  pageSize: number
}

export interface DataTablePage {
  lines: readonly DataTableLine[]
  page: number
  pageCount: number
  // The places of the first and the last row, counted from 1.
  from: number
  to: number
}

interface RowSpan {
  selectedIds: readonly string[]
  shownIds: readonly string[]
  fromId: string | null
  toId: string
}

export type HeaderCheck = boolean | 'indeterminate'

interface ScrollPlace {
  scrolledDown: number
  visibleHeight: number
  rowHeight: number
  rowCount: number
}

export interface DrawnRows {
  first: number
  // The first row that is no longer drawn.
  end: number
}

export interface ActiveCell {
  // The headings are row -1.
  row: number
  column: number
}

interface CellMove {
  key: string
  // Control, or Command on a Mac.
  isCommandHeld?: boolean
  active: ActiveCell
  rowCount: number
  columnCount: number
  rowsPerScreen: number
  isRightToLeft: boolean
}

export interface ChoiceCount {
  choice: string
  count: number
}

export const NARROWEST_COLUMN = 72
export const WIDEST_COLUMN = 640

// Rows drawn above and below the ones in sight, so a quick scroll shows no gap.
const SPARE_ROWS = 8
const WRITTEN_DAY_LENGTH = '2027-05-01'.length
const TIME_SIGNS = '0123456789:.+-Z'

// One fixed language, so that a page built ahead of time has the same order.
const words = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

export function pickNextSort(
  sort: DataTableSort | null,
  columnId: string,
): DataTableSort {
  if (sort?.columnId == columnId && sort.direction == 'ascending') {
    return { columnId, direction: 'descending' }
  }

  return { columnId, direction: 'ascending' }
}

// A row without a value stays last in either direction. Rows with the same value
// keep the order the app gave.
export function sortLines(
  lines: readonly DataTableLine[],
  sort: DataTableSort | null,
): readonly DataTableLine[] {
  if (sort == null) {
    return lines
  }

  return [...lines].sort(function compareLines(left, right) {
    const order = compareValues(
      readValue(left, sort.columnId),
      readValue(right, sort.columnId),
      sort.direction,
    )

    if (order != 0) {
      return order
    }

    return left.place - right.place
  })
}

function readValue(line: DataTableLine, columnId: string): DataTableValue {
  return line.cells.get(columnId)?.value ?? null
}

function compareValues(
  left: DataTableValue,
  right: DataTableValue,
  direction: SortDirection,
): number {
  if (left == null && right == null) {
    return 0
  }

  if (left == null) {
    return 1
  }

  if (right == null) {
    return -1
  }

  const order = comparePresentValues(left, right)

  if (direction == 'descending') {
    return -order
  }

  return order
}

function comparePresentValues(
  left: string | number,
  right: string | number,
): number {
  if (typeof left == 'number' && typeof right == 'number') {
    return left - right
  }

  return words.compare(String(left), String(right))
}

export function filterLines(
  lines: readonly DataTableLine[],
  { filters, search }: LineSearch,
): readonly DataTableLine[] {
  const searchedWords = listSearchedWords(search)

  if (filters.length == 0 && searchedWords.length == 0) {
    return lines
  }

  return lines.filter(function fitsEverything(line) {
    return (
      filters.every(function fitsFilter(filter) {
        return fitsColumnFilter(line, filter)
      }) &&
      searchedWords.every(function isSomewhereInTheRow(searchedWord) {
        return hasWord(line, searchedWord)
      })
    )
  })
}

function listSearchedWords(search: string): readonly string[] {
  return search
    .toLowerCase()
    .split(' ')
    .filter(function isWritten(word) {
      return word != ''
    })
}

function hasWord(line: DataTableLine, searchedWord: string): boolean {
  for (const cell of line.cells.values()) {
    if (isWordInCell(cell, searchedWord)) {
      return true
    }
  }

  return false
}

// 1240 and 1,240 both find $1,240.00.
function isWordInCell(cell: DataTableCell, searchedWord: string): boolean {
  return (
    cell.label.toLowerCase().includes(searchedWord) ||
    String(cell.value ?? '')
      .toLowerCase()
      .includes(searchedWord)
  )
}

function fitsColumnFilter(
  line: DataTableLine,
  filter: DataTableFilter,
): boolean {
  const cell = line.cells.get(filter.columnId)

  if (cell == null) {
    return false
  }

  switch (filter.kind) {
    case 'text': {
      const searchedWords = listSearchedWords(filter.text)

      return searchedWords.every(function isInCell(searchedWord) {
        return isWordInCell(cell, searchedWord)
      })
    }

    case 'range':
      return isInRange(cell.value, filter)

    case 'dates':
      return isBetweenDays(cell.value, filter)

    case 'choices':
      return filter.choices.includes(String(cell.value ?? ''))
  }
}

function isInRange(
  value: DataTableValue,
  { least, most }: DataTableRangeFilter,
): boolean {
  if (typeof value != 'number') {
    return false
  }

  if (least != null && value < least) {
    return false
  }

  return most == null || value <= most
}

// Days written this way stand in the order of the alphabet.
function isBetweenDays(
  value: DataTableValue,
  { earliest, latest }: DataTableDateFilter,
): boolean {
  const day = findWrittenDay(value)

  if (day == null || (earliest != null && day < earliest)) {
    return false
  }

  return latest == null || day <= latest
}

// The day on the calendar of whoever looks, not the one in Greenwich.
export function writeDay(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function readDay(writtenDay: string): Date {
  const [year = 0, month = 1, day = 1] = writtenDay
    .slice(0, WRITTEN_DAY_LENGTH)
    .split('-')
    .map(Number)

  return new Date(year, month - 1, day)
}

// The day in 2027-05-01 or 2027-05-01T22:15:00Z. Null for anything else, such as
// "-", "2027" or "2027-05-01 (est.)".
export function findWrittenDay(value: DataTableValue): string | null {
  if (typeof value != 'string') {
    return null
  }

  const day = value.slice(0, WRITTEN_DAY_LENGTH)
  const time = value.slice(WRITTEN_DAY_LENGTH)
  const dayOnTheCalendar = writeDay(readDay(day))

  // 2027-02-31 comes back as 2027-03-03.
  if (day != dayOnTheCalendar) {
    return null
  }

  if (time != '' && isWrittenTime(time) == false) {
    return null
  }

  return day
}

// T22:15, or with a space for the T. Seconds and a time zone may follow.
function isWrittenTime(time: string): boolean {
  const start = time.slice(0, 1)
  const hour = time.slice(1, 3)
  const colon = time.slice(3, 4)
  const minute = time.slice(4, 6)
  const rest = time.slice(6)

  const hasOnlyTimeSigns = [...rest].every(function isTimeSign(sign) {
    return TIME_SIGNS.includes(sign)
  })

  return (
    (start == 'T' || start == ' ') &&
    colon == ':' &&
    isTwoDigitsUpTo(hour, 23) &&
    isTwoDigitsUpTo(minute, 59) &&
    hasOnlyTimeSigns
  )
}

function isTwoDigitsUpTo(written: string, highest: number): boolean {
  const number = Number(written)
  const hasTwoDigits = String(number).padStart(2, '0') == written

  return hasTwoDigits && number >= 0 && number <= highest
}

// What isn't a day stays as the app wrote it.
export function writeDayInWords(
  written: string,
  days: Intl.DateTimeFormat,
): string {
  const day = findWrittenDay(written)

  if (day == null) {
    return written
  }

  return days.format(readDay(day))
}

export function isFilterEmpty(filter: DataTableFilter): boolean {
  switch (filter.kind) {
    case 'dates':
      return filter.earliest == null && filter.latest == null

    case 'text':
      return filter.text.trim() == ''

    case 'range':
      return filter.least == null && filter.most == null

    case 'choices':
      return filter.choices.length == 0
  }
}

// One filter per column. An empty one is taken away.
export function changeFilter(
  filters: readonly DataTableFilter[],
  changedFilter: DataTableFilter,
): readonly DataTableFilter[] {
  const isKnown = filters.some(function isSameColumn(filter) {
    return filter.columnId == changedFilter.columnId
  })

  let nextFilters: readonly DataTableFilter[] = [...filters, changedFilter]

  if (isKnown) {
    nextFilters = filters.map(function putInPlace(filter) {
      if (filter.columnId == changedFilter.columnId) {
        return changedFilter
      }

      return filter
    })
  }

  return nextFilters.filter(function hasSomethingToFind(filter) {
    return isFilterEmpty(filter) == false
  })
}

export function countChoices(
  lines: readonly DataTableLine[],
  columnId: string,
): readonly ChoiceCount[] {
  const counts = new Map<string, number>()

  for (const line of lines) {
    const value = readValue(line, columnId)

    if (value != null) {
      const choice = String(value)
      const countSoFar = counts.get(choice) ?? 0

      counts.set(choice, countSoFar + 1)
    }
  }

  return [...counts]
    .map(function toChoiceCount([choice, count]) {
      return { choice, count }
    })
    .sort(function byName(left, right) {
      return words.compare(left.choice, right.choice)
    })
}

export function countPages(rowCount: number, pageSize: number): number {
  if (pageSize < 1 || rowCount < 1) {
    return 0
  }

  return Math.ceil(rowCount / pageSize)
}

export function clampPage(page: number, pageCount: number): number {
  if (pageCount < 1) {
    return 0
  }

  return keepBetween(page, 1, pageCount)
}

export function pickPage(
  lines: readonly DataTableLine[],
  { page, pageSize }: PageChoice,
): DataTablePage {
  const pageCount = countPages(lines.length, pageSize)
  const shownPage = clampPage(page, pageCount)

  if (shownPage == 0) {
    return { lines: [], page: 0, pageCount: 0, from: 0, to: 0 }
  }

  const start = (shownPage - 1) * pageSize
  const pageLines = lines.slice(start, start + pageSize)

  return {
    lines: pageLines,
    page: shownPage,
    pageCount,
    from: start + 1,
    to: start + pageLines.length,
  }
}

export function toggleRow(
  selectedIds: readonly string[],
  rowId: string,
): readonly string[] {
  if (selectedIds.includes(rowId)) {
    return removeIds(selectedIds, [rowId])
  }

  return [...selectedIds, rowId]
}

// The span takes over what the row it starts at is: chosen or not. When that row
// is out of the list, only the pressed one changes.
export function selectSpan({
  selectedIds,
  shownIds,
  fromId,
  toId,
}: RowSpan): readonly string[] {
  if (fromId == null || shownIds.includes(fromId) == false) {
    return toggleRow(selectedIds, toId)
  }

  const fromPlace = shownIds.indexOf(fromId)
  const toPlace = shownIds.indexOf(toId)

  const spanIds = shownIds.slice(
    Math.min(fromPlace, toPlace),
    Math.max(fromPlace, toPlace) + 1,
  )

  if (selectedIds.includes(fromId)) {
    return addIds(selectedIds, spanIds)
  }

  return removeIds(selectedIds, spanIds)
}

export function addIds(
  selectedIds: readonly string[],
  addedIds: readonly string[],
): readonly string[] {
  return [...new Set([...selectedIds, ...addedIds])]
}

export function removeIds(
  selectedIds: readonly string[],
  removedIds: readonly string[],
): readonly string[] {
  const removed = new Set(removedIds)

  return selectedIds.filter(function isKept(id) {
    return removed.has(id) == false
  })
}

export function readHeaderCheck(
  shownIds: readonly string[],
  selectedIds: ReadonlySet<string>,
): HeaderCheck {
  const chosenCount = countChosen(shownIds, selectedIds)

  if (chosenCount == 0) {
    return false
  }

  if (chosenCount == shownIds.length) {
    return true
  }

  return 'indeterminate'
}

export function countChosen(
  ids: readonly string[],
  selectedIds: ReadonlySet<string>,
): number {
  return ids.filter(function isChosen(id) {
    return selectedIds.has(id)
  }).length
}

export function pickDrawnRows({
  scrolledDown,
  visibleHeight,
  rowHeight,
  rowCount,
}: ScrollPlace): DrawnRows {
  // A search can leave fewer rows than somebody has already scrolled past.
  const furthest = Math.max(rowCount * rowHeight - visibleHeight, 0)
  const placeInRows = Math.min(Math.max(scrolledDown, 0), furthest)
  const firstInSight = Math.floor(placeInRows / rowHeight)
  const countInSight = Math.ceil(visibleHeight / rowHeight) + 1

  // New rows are drawn a few at a time, not at every row that passes.
  const step = SPARE_ROWS / 2
  const settledFirst = Math.floor(firstInSight / step) * step

  return {
    first: Math.max(settledFirst - SPARE_ROWS, 0),
    end: Math.min(settledFirst + countInSight + SPARE_ROWS + step, rowCount),
  }
}

export function clampColumnWidth(width: number): number {
  const wholeWidth = Math.round(width)

  return keepBetween(wholeWidth, NARROWEST_COLUMN, WIDEST_COLUMN)
}

// Null when the key does not move.
export function moveActiveCell({
  key,
  isCommandHeld = false,
  active,
  rowCount,
  columnCount,
  rowsPerScreen,
  isRightToLeft,
}: CellMove): ActiveCell | null {
  const lastRow = rowCount - 1
  const lastColumn = columnCount - 1
  let towardsEnd = 1

  if (isRightToLeft) {
    towardsEnd = -1
  }

  function moveTo(row: number, column: number): ActiveCell {
    return {
      row: Math.min(Math.max(row, -1), lastRow),
      column: Math.min(Math.max(column, 0), lastColumn),
    }
  }

  if (isCommandHeld && key == 'Home') {
    return moveTo(0, 0)
  }

  if (isCommandHeld && key == 'End') {
    return moveTo(lastRow, lastColumn)
  }

  switch (key) {
    case 'ArrowDown':
      return moveTo(active.row + 1, active.column)

    case 'ArrowUp':
      return moveTo(active.row - 1, active.column)

    case 'ArrowRight':
      return moveTo(active.row, active.column + towardsEnd)

    case 'ArrowLeft':
      return moveTo(active.row, active.column - towardsEnd)

    case 'PageDown':
      return moveTo(active.row + rowsPerScreen, active.column)

    case 'PageUp':
      return moveTo(active.row - rowsPerScreen, active.column)

    case 'Home':
      return moveTo(active.row, 0)

    case 'End':
      return moveTo(active.row, lastColumn)

    default:
      return null
  }
}
