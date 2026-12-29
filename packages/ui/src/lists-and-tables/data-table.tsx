import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { DataTableGrid } from './data-table-grid'
import {
  type DataTableRow,
  type DataTableSettings,
  sharedDataTable,
  useDataTable,
  useDataTableState,
} from './data-table-state'
import {
  DataTableFilterChips,
  DataTableToolbar,
  ToolButton,
  writeCount,
} from './data-table-toolbar'

export { DataTableGrid } from './data-table-grid'
export type {
  DataTableChoiceFilter,
  DataTableDateFilter,
  DataTableFilter,
  DataTableRangeFilter,
  DataTableSort,
  DataTableTextFilter,
  SortDirection,
} from './data-table-rules'
export type {
  ColumnWidths,
  DataTableAction,
  DataTableColumn,
  DataTableColumnKind,
  DataTableQuestion,
  DataTableRow,
  DataTableSize,
  DataTableStatus,
} from './data-table-state'
export { DataTableFilterChips, DataTableToolbar } from './data-table-toolbar'
export type { DataTableLabels } from './data-table-words'

interface DataTableProps<Row extends DataTableRow>
  extends DataTableSettings<Row> {
  // Your own arrangement of the parts below.
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface DataTableFooterProps {
  style?: StyleProp<ViewStyle>
}

export function DataTable<Row extends DataTableRow>({
  children,
  style,
  entrance,
  ...settings
}: DataTableProps<Row>) {
  const looks = useLooks(describeLooks)
  const state = useDataTableState(settings)

  return (
    <Entrance preset={entrance} style={[looks.table, style]}>
      <sharedDataTable.Provider value={state}>
        {children ?? <WholeTable />}
      </sharedDataTable.Provider>
    </Entrance>
  )
}

function WholeTable() {
  return (
    <>
      <DataTableToolbar />
      <DataTableFilterChips />
      <DataTableGrid />
      <DataTableFooter />
    </>
  )
}

export function DataTableFooter({ style }: DataTableFooterProps) {
  const looks = useLooks(describeLooks)
  const table = useDataTable()
  const { labels, shownPage, isPaged, knownCount } = table

  function turnBack() {
    table.turnToPage(shownPage.page - 1)
  }

  function turnForward() {
    table.turnToPage(shownPage.page + 1)
  }

  if (table.view != 'rows') {
    return <View style={[looks.footer, style]} />
  }

  const count = writeCount(knownCount, table)
  let place = labels.rows(count)

  // After an error the rows are still those of another page.
  if (isPaged && table.status != 'error') {
    const from = writeCount(shownPage.from, table)
    const to = writeCount(shownPage.to, table)

    place = labels.range(from, to, count)
  }

  return (
    <View style={[looks.footer, style]}>
      <Text aria-live="polite" style={looks.place}>
        {place}
      </Text>

      {isPaged && (
        <View style={looks.turns}>
          <ToolButton
            disabled={shownPage.page <= 1}
            icon="chevron-left"
            isLabelShown={false}
            label={labels.previousPage}
            onPress={turnBack}
          />
          <ToolButton
            disabled={shownPage.page >= shownPage.pageCount}
            icon="chevron-right"
            isLabelShown={false}
            label={labels.nextPage}
            onPress={turnForward}
          />
        </View>
      )}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    table: {
      width: '100%',
      gap: 8,
    },
    footer: {
      minHeight: 44,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingStart: 12,
    },
    place: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
    turns: {
      flexDirection: 'row',
    },
  })

  return looks
}

prepareLooks(describeLooks)
