import { SortableTable, type TableSort } from 'base-native/sortable-table'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/sortable-table.json'
import { docsColors } from '@/docs/docs-colors'

const PAGE_SIZE = 4

const COLUMNS = [
  { columnKey: 'runner', heading: copy.showcaseRunner, widthShare: 1.6 },
  { columnKey: 'time', heading: copy.showcaseTime, widthShare: 0.8 },
  { columnKey: 'group', heading: copy.showcaseGroup },
]

interface Finish {
  runner: string
  time: string
  group: string
}

const FINISHES: readonly Finish[] = [
  { runner: 'Priya Nair', time: '41:08', group: 'W 30–39' },
  { runner: 'Jonas Weber', time: '39:52', group: 'M 40–49' },
  { runner: 'Aiko Tanaka', time: '44:37', group: 'W 20–29' },
  { runner: 'Diego Ramos', time: '38:15', group: 'M 20–29' },
  { runner: 'Hana Novak', time: '47:03', group: 'W 40–49' },
  { runner: 'Sam Okafor', time: '42:26', group: 'M 30–39' },
  { runner: 'Lena Fischer', time: '40:44', group: 'W 30–39' },
  { runner: 'Omar Haddad', time: '43:19', group: 'M 20–29' },
]

const LABELS = {
  ascendingWord: copy.showcaseAscending,
  descendingWord: copy.showcaseDescending,
  nextLabel: copy.showcaseNext,
  pageJoiner: copy.showcaseJoiner,
  previousLabel: copy.showcasePrevious,
}

const FIRST_SORT: TableSort = { columnKey: 'time', direction: 'ascending' }

export function SortableTableShowcase() {
  const [sort, setSort] = useState(FIRST_SORT)
  const [pageNumber, setPageNumber] = useState(1)

  function sortFinishes(nextSort: TableSort) {
    setSort(nextSort)
    setPageNumber(1)
  }

  const lines = FINISHES.map(function toLine(finish) {
    return {
      lineKey: finish.runner,
      cells: [
        { columnKey: 'runner', label: finish.runner },
        { columnKey: 'time', label: finish.time },
        { columnKey: 'group', label: finish.group },
      ],
    }
  })

  return (
    <View style={looks.panel}>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <SortableTable
        entrance="none"
        labels={LABELS}
        onSortChange={sortFinishes}
        onPageChange={setPageNumber}
        roster={{ columns: COLUMNS, lines }}
        sortPage={{ pageNumber, pageSize: PAGE_SIZE, sort }}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  panel: {
    width: '100%',
    maxWidth: 560,
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
    boxShadow: docsColors.sheetShadow,
  },
  title: {
    paddingHorizontal: theme.actionGap,
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
})
