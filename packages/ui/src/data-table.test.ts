import { describe, expect, test } from 'vitest'

import {
  changeFilter,
  clampColumnWidth,
  countChoices,
  type DataTableCell,
  type DataTableFilter,
  type DataTableLine,
  type DataTableSort,
  filterLines,
  moveActiveCell,
  pickDrawnRows,
  pickNextSort,
  pickPage,
  readDay,
  readHeaderCheck,
  selectSpan,
  sortLines,
  writeDay,
  writeDayInWords,
} from './data-table-rules'
import { englishDataTableWords, sayFilter } from './data-table-words'

const englishDays = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

interface PageAsk {
  lines: readonly DataTableLine[]
  sort: DataTableSort
  pageSize: number
  page: number
}

function pickSortedPage({ lines, sort, pageSize, page }: PageAsk) {
  return pickPage(sortLines(lines, sort), { page, pageSize })
}

function readIds(lines: readonly DataTableLine[]) {
  return lines.map(function readLineId(line) {
    return line.id
  })
}

const ascendingName: DataTableSort = {
  columnId: 'name',
  direction: 'ascending',
}

const descendingName: DataTableSort = {
  columnId: 'name',
  direction: 'descending',
}

const loftLines = [
  createLine(0, 'samir', { name: 'Samir Haddad', role: 'Producer' }),
  createLine(1, 'ada', { name: 'Ada Costa', role: 'Editor' }),
  createLine(2, 'noa', { name: 'Noa Berg', role: 'Writer' }),
  createLine(3, 'leah', { name: 'Leah Okonkwo', role: 'Designer' }),
]

const invoiceLines = [
  createLine(0, 'alder', { customer: 'Alder & Finch', amount: 1240 }),
  createLine(1, 'moreno', { customer: 'Casa Moreno', amount: 86 }),
  createLine(2, 'fjord', { customer: 'Fjord Outfitters', amount: 415 }),
  createLine(3, 'grain', { customer: 'Grain & Co', amount: null }),
]

describe('sorting into pages', function describeSortedPages() {
  test('returns the first two names when the name column is ascending', function firstAscendingPage() {
    const page = pickSortedPage({
      lines: loftLines,
      sort: ascendingName,
      pageSize: 2,
      page: 1,
    })

    expect(readIds(page.lines)).toEqual(['ada', 'leah'])
    expect(page.pageCount).toBe(2)
    expect(page.page).toBe(1)
  })

  test('returns the later names on the second page', function secondAscendingPage() {
    const page = pickSortedPage({
      lines: loftLines,
      sort: ascendingName,
      pageSize: 2,
      page: 2,
    })

    expect(readIds(page.lines)).toEqual(['noa', 'samir'])
    expect(page.page).toBe(2)
  })

  test('returns the last names first when the name column is descending', function firstDescendingPage() {
    const page = pickSortedPage({
      lines: loftLines,
      sort: descendingName,
      pageSize: 2,
      page: 1,
    })

    expect(readIds(page.lines)).toEqual(['samir', 'noa'])
  })

  test('returns the role order when the role column is ascending', function firstRolePage() {
    const page = pickSortedPage({
      lines: loftLines,
      sort: { columnId: 'role', direction: 'ascending' },
      pageSize: 2,
      page: 1,
    })

    expect(readIds(page.lines)).toEqual(['leah', 'ada'])
  })

  test('clamps a late page to the last page', function clampsLatePage() {
    const page = pickSortedPage({
      lines: loftLines,
      sort: ascendingName,
      pageSize: 2,
      page: 9,
    })

    expect(readIds(page.lines)).toEqual(['noa', 'samir'])
    expect(page.page).toBe(2)
  })

  test('clamps an early page to the first page', function clampsEarlyPage() {
    const page = pickSortedPage({
      lines: loftLines,
      sort: ascendingName,
      pageSize: 2,
      page: 0,
    })

    expect(readIds(page.lines)).toEqual(['ada', 'leah'])
    expect(page.page).toBe(1)
  })

  test('keeps the earlier row first when the values tie', function keepsTiedOrder() {
    const tiedLines = [
      createLine(0, 'first', { name: 'Ada Costa' }),
      createLine(1, 'second', { name: 'Ada Costa' }),
    ]

    expect(readIds(sortLines(tiedLines, ascendingName))).toEqual([
      'first',
      'second',
    ])
    expect(readIds(sortLines(tiedLines, descendingName))).toEqual([
      'first',
      'second',
    ])
  })

  test('keeps an absent value last in either direction', function keepsAbsentLast() {
    const missingNameLines = [
      createLine(0, 'missing', { name: null }),
      createLine(1, 'ada', { name: 'Ada Costa' }),
    ]

    expect(readIds(sortLines(missingNameLines, ascendingName))).toEqual([
      'ada',
      'missing',
    ])
    expect(readIds(sortLines(missingNameLines, descendingName))).toEqual([
      'ada',
      'missing',
    ])
  })

  test('returns nothing when the page size is too small', function rejectsSmallPage() {
    const page = pickSortedPage({
      lines: loftLines,
      sort: ascendingName,
      pageSize: 0,
      page: 1,
    })

    expect(page.lines).toEqual([])
    expect(page.pageCount).toBe(0)
    expect(page.page).toBe(0)
  })

  test('sorts amounts as numbers, not as words', function sortsAmounts() {
    const sorted = sortLines(invoiceLines, {
      columnId: 'amount',
      direction: 'ascending',
    })

    expect(readIds(sorted)).toEqual(['moreno', 'fjord', 'alder', 'grain'])
  })

  test('sorts cents and refunds by what they are worth', function sortsCents() {
    const lines = [
      createLine(0, 'half', { amount: 86.5 }),
      createLine(1, 'quarter', { amount: 86.25 }),
      createLine(2, 'small-refund', { amount: -20 }),
      createLine(3, 'large-refund', { amount: -300 }),
    ]

    const sorted = sortLines(lines, {
      columnId: 'amount',
      direction: 'ascending',
    })

    expect(readIds(sorted)).toEqual([
      'large-refund',
      'small-refund',
      'quarter',
      'half',
    ])
  })

  test('says which rows a short last page holds', function describesLastPage() {
    const page = pickPage(loftLines, { page: 2, pageSize: 3 })

    expect(page.from).toBe(4)
    expect(page.to).toBe(4)
  })

  test('a second press on the same heading flips the direction', function flipsDirection() {
    expect(pickNextSort(null, 'name')).toEqual(ascendingName)
    expect(pickNextSort(ascendingName, 'name')).toEqual(descendingName)
    expect(pickNextSort(descendingName, 'name')).toEqual(ascendingName)
    expect(pickNextSort(descendingName, 'role').direction).toBe('ascending')
  })
})

describe('finding rows', function describeFinding() {
  test('finds rows that hold every typed word, in any column', function findsEveryWord() {
    const found = filterLines(loftLines, { filters: [], search: 'ada edi' })

    expect(readIds(found)).toEqual(['ada'])
  })

  test('finds an amount as it is written and as it is stored', function findsAmounts() {
    const written = filterLines(invoiceLines, { filters: [], search: '1,240' })
    const stored = filterLines(invoiceLines, { filters: [], search: '1240' })

    expect(readIds(written)).toEqual(['alder'])
    expect(readIds(stored)).toEqual(['alder'])
  })

  test('a range includes both of its ends and leaves out rows without an amount', function includesEnds() {
    const range: DataTableFilter = {
      kind: 'range',
      columnId: 'amount',
      least: 86,
      most: 415,
    }

    const found = filterLines(invoiceLines, { filters: [range], search: '' })

    expect(readIds(found)).toEqual(['moreno', 'fjord'])
  })

  test('a span of days includes both days, whatever the hour', function includesDays() {
    const lines = [
      createLine(0, 'april', { due: '2027-04-30' }),
      createLine(1, 'first', { due: '2027-05-01' }),
      createLine(2, 'evening', { due: '2027-05-08T22:15:00Z' }),
      createLine(3, 'later', { due: '2027-05-09' }),
      createLine(4, 'open', { due: null }),
    ]

    const span: DataTableFilter = {
      kind: 'dates',
      columnId: 'due',
      earliest: '2027-05-01',
      latest: '2027-05-08',
    }

    const found = filterLines(lines, { filters: [span], search: '' })

    expect(readIds(found)).toEqual(['first', 'evening'])
  })

  test('a day chosen on the calendar stays that day in every time zone', function keepsDay() {
    expect(writeDay(new Date(2027, 4, 1, 0, 5))).toBe('2027-05-01')
    expect(writeDay(new Date(2027, 4, 1, 23, 55))).toBe('2027-05-01')
    expect(writeDay(readDay('2027-05-01'))).toBe('2027-05-01')
  })

  test.each([
    ['2027-05-01', 'May 1, 2027'],
    ['2028-02-29', 'Feb 29, 2028'],
    ['2027-05-01T22:15:00Z', 'May 1, 2027'],
    ['2027-05-01T22:15:00.123+02:00', 'May 1, 2027'],
    ['2027-05-01 22:15', 'May 1, 2027'],
  ])('writes the day %s in words', function writesDay(given, shown) {
    expect(writeDayInWords(given, englishDays)).toBe(shown)
  })

  test.each([
    '',
    ' ',
    '-',
    '0',
    '2027',
    '2027-05',
    '2027-5-1',
    '01.05.2027',
    '2027-02-31',
    '2027-02-29',
    '2027-13-01',
    '2027-05-00',
    '2027-05-01 (est.)',
    '2027-05-01 or later',
    '2027-05-01T',
    '2027-05-01T25:00',
    '2027-05-01T10:75',
    '2027-05-01T-1:30',
    '2027-05-011',
    'Not planned',
  ])('leaves "%s" in a date column as the app gave it', function keeps(given) {
    expect(writeDayInWords(given, englishDays)).toBe(given)
  })

  test('a row without a real day fits no span of days', function skipsNoDay() {
    const lines = [
      createLine(0, 'planned', { due: '2027-05-01' }),
      createLine(1, 'words', { due: 'Not planned' }),
      createLine(2, 'dash', { due: '-' }),
      createLine(3, 'impossible', { due: '2027-02-31' }),
    ]
    const everyDay = { kind: 'dates', columnId: 'due' } as const

    const fromApril = filterLines(lines, {
      filters: [{ ...everyDay, earliest: '2027-04-01', latest: null }],
      search: '',
    })
    const byJune = filterLines(lines, {
      filters: [{ ...everyDay, earliest: null, latest: '2027-06-01' }],
      search: '',
    })

    expect(readIds(fromApril)).toEqual(['planned'])
    expect(readIds(byJune)).toEqual(['planned'])
  })

  test.each<[string, DataTableFilter]>([
    ['contains casa', { kind: 'text', columnId: 'customer', text: 'casa' }],
    [
      'from €500',
      { kind: 'range', columnId: 'amount', least: 500, most: null },
    ],
    [
      'up to €900',
      { kind: 'range', columnId: 'amount', least: null, most: 900 },
    ],
    [
      'is €500 to €900',
      { kind: 'range', columnId: 'amount', least: 500, most: 900 },
    ],
    [
      'is Draft, Open or Paid',
      {
        kind: 'choices',
        columnId: 'status',
        choices: ['Draft', 'Open', 'Paid'],
      },
    ],
  ])('says a filter like a person: %s', function saysFilter(sentence, filter) {
    const { link, picked } = sayFilter(
      filter,
      englishDataTableWords,
      writeEuros,
    )

    expect(`${link} ${picked}`).toBe(sentence)
  })

  test('says a last day as by, and one whole day only once', function saysDays() {
    const byMay: DataTableFilter = {
      kind: 'dates',
      columnId: 'due',
      earliest: null,
      latest: '2027-05-01',
    }

    const oneDay: DataTableFilter = { ...byMay, earliest: '2027-05-01' }

    expect(sayFilter(byMay, englishDataTableWords, String)).toEqual({
      link: 'by',
      picked: '2027-05-01',
    })
    expect(sayFilter(oneDay, englishDataTableWords, String)).toEqual({
      link: 'is',
      picked: '2027-05-01',
    })
  })

  test('a row has to fit every filter', function fitsAllFilters() {
    const filters: readonly DataTableFilter[] = [
      { kind: 'choices', columnId: 'role', choices: ['Editor', 'Writer'] },
      { kind: 'text', columnId: 'name', text: 'noa' },
    ]

    const found = filterLines(loftLines, { filters, search: '' })

    expect(readIds(found)).toEqual(['noa'])
  })

  test('an emptied filter goes away instead of hiding every row', function removesEmptyFilter() {
    const editors: DataTableFilter = {
      kind: 'choices',
      columnId: 'role',
      choices: ['Editor'],
    }

    expect(changeFilter([editors], { ...editors, choices: [] })).toEqual([])
  })

  test('counts how many rows each choice has', function countsChoices() {
    const lines = [
      createLine(0, 'one', { status: 'Paid' }),
      createLine(1, 'two', { status: 'Open' }),
      createLine(2, 'three', { status: 'Paid' }),
    ]

    expect(countChoices(lines, 'status')).toEqual([
      { choice: 'Open', count: 1 },
      { choice: 'Paid', count: 2 },
    ])
  })
})

describe('choosing rows', function describeChoosing() {
  const shownIds = ['a', 'b', 'c', 'd', 'e']

  test('shift chooses everything between the two rows, upwards too', function choosesSpan() {
    const down = selectSpan({
      selectedIds: ['b'],
      shownIds,
      fromId: 'b',
      toId: 'd',
    })
    const up = selectSpan({
      selectedIds: ['d'],
      shownIds,
      fromId: 'd',
      toId: 'b',
    })

    expect(down.toSorted()).toEqual(['b', 'c', 'd'])
    expect(up.toSorted()).toEqual(['b', 'c', 'd'])
  })

  test('a span that starts at a row just cleared clears the rest too', function clearsSpan() {
    const cleared = selectSpan({
      selectedIds: ['a', 'c', 'd'],
      shownIds,
      fromId: 'b',
      toId: 'd',
    })

    expect(cleared).toEqual(['a'])
  })

  test('a span from a row that a filter hides chooses only the pressed row', function ignoresHiddenStart() {
    const chosen = selectSpan({
      selectedIds: ['z'],
      shownIds,
      fromId: 'z',
      toId: 'd',
    })

    expect(chosen).toEqual(['z', 'd'])
  })

  test('the box in the heading is half checked when only some rows are', function readsHeaderBox() {
    expect(readHeaderCheck(shownIds, new Set())).toBe(false)
    expect(readHeaderCheck(shownIds, new Set(['a']))).toBe('indeterminate')
    expect(readHeaderCheck(shownIds, new Set(shownIds))).toBe(true)
  })
})

describe('drawing and moving', function describeDrawing() {
  test('draws only the rows in sight and a few around them', function drawsFewRows() {
    const drawn = pickDrawnRows({
      scrolledDown: 44 * 500,
      visibleHeight: 396,
      rowHeight: 44,
      rowCount: 1000,
    })

    expect(drawn.first).toBeLessThanOrEqual(500)
    expect(drawn.end).toBeGreaterThanOrEqual(509)
    expect(drawn.end - drawn.first).toBeLessThan(40)
  })

  test('still draws rows when a search leaves fewer than were scrolled past', function drawsAfterSearch() {
    const drawn = pickDrawnRows({
      scrolledDown: 20_000,
      visibleHeight: 440,
      rowHeight: 44,
      rowCount: 12,
    })

    expect(drawn).toEqual({ first: 0, end: 12 })
  })

  test('draws the last rows at the very end', function drawsLastRows() {
    const drawn = pickDrawnRows({
      scrolledDown: 44 * 1000 - 396,
      visibleHeight: 396,
      rowHeight: 44,
      rowCount: 1000,
    })

    expect(drawn.end).toBe(1000)
  })

  test('the arrow keys follow the direction of reading', function followsReading() {
    const move = {
      key: 'ArrowRight',
      active: { row: 2, column: 1 },
      rowCount: 10,
      columnCount: 4,
      rowsPerScreen: 5,
    }

    expect(moveActiveCell({ ...move, isRightToLeft: false })?.column).toBe(2)
    expect(moveActiveCell({ ...move, isRightToLeft: true })?.column).toBe(0)
  })

  test('control with End goes to the very last cell', function goesToTheEnd() {
    const move = {
      active: { row: 4, column: 1 },
      isCommandHeld: true,
      rowCount: 1000,
      columnCount: 4,
      rowsPerScreen: 5,
      isRightToLeft: false,
    }

    expect(moveActiveCell({ ...move, key: 'End' })).toEqual({
      row: 999,
      column: 3,
    })
    expect(moveActiveCell({ ...move, key: 'Home' })).toEqual({
      row: 0,
      column: 0,
    })
  })

  test('a key never leaves the table', function staysInside() {
    const corner = {
      active: { row: 9, column: 3 },
      rowCount: 10,
      columnCount: 4,
      rowsPerScreen: 5,
      isRightToLeft: false,
    }

    expect(moveActiveCell({ ...corner, key: 'PageDown' })?.row).toBe(9)
    expect(moveActiveCell({ ...corner, key: 'ArrowRight' })?.column).toBe(3)
  })

  test('a column can not be dragged until it is gone', function keepsColumn() {
    expect(clampColumnWidth(-40)).toBe(72)
    expect(clampColumnWidth(9000)).toBe(640)
  })
})

function createLine(
  place: number,
  id: string,
  values: Record<string, string | number | null>,
): DataTableLine {
  const cells = Object.entries(values).map(function toCell([columnId, value]): [
    string,
    DataTableCell,
  ] {
    return [columnId, { value, label: writeLabel(value) }]
  })

  return { id, place, cells: new Map(cells) }
}

function writeEuros(amount: string | number): string {
  return `€${amount}`
}

function writeLabel(value: string | number | null): string {
  if (value == null) {
    return ''
  }

  if (typeof value == 'number') {
    return `€${value.toLocaleString('en')}.00`
  }

  return value
}
