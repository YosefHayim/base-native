import { SortableTable } from 'base-native/sortable-table'

import copy from '@/copy/sortable-table.json'

import { createPlayground } from '../playground-section/playground'

function keepSort() {}

function keepPage() {}

export const sortableTablePlayground = createPlayground({
  control: SortableTable,
  apiRows: copy.api,
  importsByPath: { 'base-native/sortable-table': { SortableTable } },
  start: (
    <SortableTable
      labels={{
        ascendingWord: copy.ascendingWord,
        descendingWord: copy.descendingWord,
        nextLabel: copy.nextLabel,
        pageJoiner: copy.pageJoiner,
        previousLabel: copy.previousLabel,
      }}
      roster={{
        columns: [
          { columnKey: 'name', heading: copy.nameHeading },
          { columnKey: 'role', heading: copy.roleHeading },
        ],
        lines: [
          {
            lineKey: 'ada',
            cells: [
              { columnKey: 'name', label: copy.adaName },
              { columnKey: 'role', label: copy.adaRole },
            ],
          },
          {
            lineKey: 'noa',
            cells: [
              { columnKey: 'name', label: copy.noaName },
              { columnKey: 'role', label: copy.noaRole },
            ],
          },
        ],
      }}
      sortPage={{
        pageNumber: 1,
        pageSize: 2,
        sort: { columnKey: 'name', direction: 'ascending' },
      }}
      onPageChange={keepPage}
      onSortChange={keepSort}
    />
  ),
  dataTypes: {
    roster: 'SortableTableRoster',
    sortPage: 'SortableTableSortPage',
  },
  isWide: true,
})
