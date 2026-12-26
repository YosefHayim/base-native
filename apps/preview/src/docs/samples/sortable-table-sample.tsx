import {
  type SortableLine,
  SortableTable,
  type SortableTableRoster,
  type SortableTableSortPage,
} from 'base-native/sortable-table'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/sortable-table.json'

export function SortableTableSample() {
  return (
    <View style={looks.plate}>
      <SortableTable
        entrance="none"
        labels={copy}
        onSortChange={ignoreSort}
        onPageChange={ignorePageTurn}
        roster={teamRoster}
        sortPage={firstPageByName}
      />
    </View>
  )
}

const tableSampleWidth = 224

const looks = StyleSheet.create({
  plate: {
    width: tableSampleWidth,
  },
})

function ignoreSort() {
  return
}

function ignorePageTurn() {
  return
}

const teamLines: readonly SortableLine[] = [
  {
    cells: [
      { columnKey: 'name', label: copy.samirName },
      { columnKey: 'role', label: copy.samirRole },
    ],
    lineKey: 'samir',
  },
  {
    cells: [
      { columnKey: 'name', label: copy.adaName },
      { columnKey: 'role', label: copy.adaRole },
    ],
    lineKey: 'ada',
  },
  {
    cells: [
      { columnKey: 'name', label: copy.noaName },
      { columnKey: 'role', label: copy.noaRole },
    ],
    lineKey: 'noa',
  },
]

const teamRoster: SortableTableRoster = {
  columns: [
    { columnKey: 'name', heading: copy.nameHeading },
    { columnKey: 'role', heading: copy.roleHeading },
  ],
  lines: teamLines,
}

const firstPageByName: SortableTableSortPage = {
  pageNumber: 1,
  pageSize: 2,
  sort: { columnKey: 'name', direction: 'ascending' },
}
