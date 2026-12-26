import {
  type SortableCell,
  type SortableColumn,
  type SortableLine,
  SortableTable,
  type SortableTableLabels,
  type SortableTableRoster,
  type SortableTableSortPage,
  type TableSort,
} from 'base-native/sortable-table'
import { useEffect, useState } from 'react'
import copy from '@/copy/sortable-table.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

interface LoftPerson {
  desk: string
  lineKey: string
  name: string
  role: string
}

const nameColumn = 'name'
const roleColumn = 'role'
const deskColumn = 'desk'
const firstPage = 1
const pageSize = 2

const startingSort: TableSort = {
  columnKey: nameColumn,
  direction: 'ascending',
}

const columns: readonly SortableColumn[] = [
  { columnKey: nameColumn, heading: copy.nameHeading },
  { columnKey: roleColumn, heading: copy.roleHeading },
  { columnKey: deskColumn, heading: copy.deskHeading },
]

const loftPeople: readonly LoftPerson[] = [
  {
    desk: copy.samirDesk,
    lineKey: 'samir',
    name: copy.samirName,
    role: copy.samirRole,
  },
  {
    desk: copy.adaDesk,
    lineKey: 'ada',
    name: copy.adaName,
    role: copy.adaRole,
  },
  {
    desk: copy.noaDesk,
    lineKey: 'noa',
    name: copy.noaName,
    role: copy.noaRole,
  },
  {
    desk: copy.leahDesk,
    lineKey: 'leah',
    name: copy.leahName,
    role: copy.leahRole,
  },
]

const loftLines: readonly SortableLine[] = loftPeople.map(
  function createSortableLine(person: LoftPerson): SortableLine {
    const nameCell: SortableCell = {
      columnKey: nameColumn,
      label: person.name,
    }
    const roleCell: SortableCell = {
      columnKey: roleColumn,
      label: person.role,
    }
    const deskCell: SortableCell = {
      columnKey: deskColumn,
      label: person.desk,
    }

    return {
      cells: [nameCell, roleCell, deskCell],
      lineKey: person.lineKey,
    }
  },
)

const roster: SortableTableRoster = {
  columns,
  lines: loftLines,
}

const footerLabels: SortableTableLabels = {
  ascendingWord: copy.ascendingWord,
  descendingWord: copy.descendingWord,
  nextLabel: copy.nextLabel,
  pageJoiner: copy.pageJoiner,
  previousLabel: copy.previousLabel,
}

export function SortableTablePreview() {
  useEffect(installThemeColors, [])

  const [sort, setSort] = useState(startingSort)
  const [pageNumber, setPageNumber] = useState(firstPage)
  const sortPage: SortableTableSortPage = {
    pageNumber,
    pageSize,
    sort,
  }

  function handleSortColumn(nextSort: TableSort) {
    setSort(nextSort)
    setPageNumber(firstPage)
  }

  function handleTurnPage(nextPageNumber: number) {
    setPageNumber(nextPageNumber)
  }

  return (
    <SampleBoard>
      <SampleGroup note={copy.sortedNote} title={copy.sortedTitle}>
        <SampleCase api={copy.sortedApi} name={copy.sortedName} span="full">
          <SortableTable
            entrance="none"
            labels={footerLabels}
            onSortChange={handleSortColumn}
            onPageChange={handleTurnPage}
            roster={roster}
            sortPage={sortPage}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
