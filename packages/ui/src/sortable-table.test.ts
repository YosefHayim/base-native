import { describe, expect, test } from 'vitest'

import {
  pickSortedTablePage,
  type SortableCell,
  type SortableLine,
  type TableSort,
} from './sortable-table'

function readLineKeys(lines: readonly SortableLine[]) {
  return lines.map(function readLineKey(line: SortableLine) {
    return line.lineKey
  })
}

function returnsTheFirstAscendingPage() {
  const page = pickSortedTablePage(loftLines, ascendingName, 2, 1)

  expect(readLineKeys(page.lines)).toEqual(['ada', 'leah'])
  expect(page.pageCount).toBe(2)
  expect(page.pageNumber).toBe(1)
}

function returnsTheSecondAscendingPage() {
  const page = pickSortedTablePage(loftLines, ascendingName, 2, 2)

  expect(readLineKeys(page.lines)).toEqual(['noa', 'samir'])
  expect(page.pageNumber).toBe(2)
}

function returnsTheFirstDescendingPage() {
  const page = pickSortedTablePage(loftLines, descendingName, 2, 1)

  expect(readLineKeys(page.lines)).toEqual(['samir', 'noa'])
}

function returnsTheFirstRolePage() {
  const page = pickSortedTablePage(loftLines, ascendingRole, 2, 1)

  expect(readLineKeys(page.lines)).toEqual(['leah', 'ada'])
}

function clampsALatePageToTheLastPage() {
  const page = pickSortedTablePage(loftLines, ascendingName, 2, 9)

  expect(readLineKeys(page.lines)).toEqual(['noa', 'samir'])
  expect(page.pageNumber).toBe(2)
}

function clampsAnEarlyPageToTheFirstPage() {
  const page = pickSortedTablePage(loftLines, ascendingName, 2, 0)

  expect(readLineKeys(page.lines)).toEqual(['ada', 'leah'])
  expect(page.pageNumber).toBe(1)
}

function keepsTheEarlierLineWhenLabelsTie() {
  const ascendingPage = pickSortedTablePage(tiedLines, ascendingName, 2, 1)
  const descendingPage = pickSortedTablePage(tiedLines, descendingName, 2, 1)

  expect(readLineKeys(ascendingPage.lines)).toEqual(['first', 'second'])
  expect(readLineKeys(descendingPage.lines)).toEqual(['first', 'second'])
}

function keepsAnAbsentLabelLast() {
  const ascendingPage = pickSortedTablePage(
    missingNameLines,
    ascendingName,
    2,
    1,
  )
  const descendingPage = pickSortedTablePage(
    missingNameLines,
    descendingName,
    2,
    1,
  )

  expect(readLineKeys(ascendingPage.lines)).toEqual(['ada', 'missing'])
  expect(readLineKeys(descendingPage.lines)).toEqual(['ada', 'missing'])
}

function returnsNothingWhenThePageSizeIsTooSmall() {
  const page = pickSortedTablePage(loftLines, ascendingName, 0, 1)

  expect(page.lines).toEqual([])
  expect(page.pageCount).toBe(0)
  expect(page.pageNumber).toBe(0)
}

function describePickSortedTablePage() {
  test(
    'returns the first two names when the name column is ascending',
    returnsTheFirstAscendingPage,
  )
  test(
    'returns the later names on the second page',
    returnsTheSecondAscendingPage,
  )
  test(
    'returns the last names first when the name column is descending',
    returnsTheFirstDescendingPage,
  )
  test(
    'returns the role order when the role column is ascending',
    returnsTheFirstRolePage,
  )
  test('clamps a late page to the last page', clampsALatePageToTheLastPage)
  test(
    'clamps an early page to the first page',
    clampsAnEarlyPageToTheFirstPage,
  )
  test(
    'keeps the earlier line first when the labels tie',
    keepsTheEarlierLineWhenLabelsTie,
  )
  test('keeps an absent label last in either direction', keepsAnAbsentLabelLast)
  test(
    'returns nothing when the page size is too small',
    returnsNothingWhenThePageSizeIsTooSmall,
  )
}

describe('pickSortedTablePage', describePickSortedTablePage)

function createLine(
  lineKey: string,
  name: string | null,
  role: string,
): SortableLine {
  const cells: SortableCell[] = []

  if (name != null) {
    cells.push({
      columnKey: 'name',
      label: name,
    })
  }

  cells.push({
    columnKey: 'role',
    label: role,
  })

  return {
    cells,
    lineKey,
  }
}

const ascendingName: TableSort = {
  columnKey: 'name',
  direction: 'ascending',
}

const descendingName: TableSort = {
  columnKey: 'name',
  direction: 'descending',
}

const ascendingRole: TableSort = {
  columnKey: 'role',
  direction: 'ascending',
}

const loftLines: readonly SortableLine[] = [
  createLine('samir', 'Samir Haddad', 'Producer'),
  createLine('ada', 'Ada Costa', 'Editor'),
  createLine('noa', 'Noa Berg', 'Writer'),
  createLine('leah', 'Leah Okonkwo', 'Designer'),
]

const tiedLines: readonly SortableLine[] = [
  createLine('first', 'Ada Costa', 'Editor'),
  createLine('second', 'Ada Costa', 'Writer'),
]

const missingNameLines: readonly SortableLine[] = [
  createLine('missing', null, 'Editor'),
  createLine('ada', 'Ada Costa', 'Writer'),
]
