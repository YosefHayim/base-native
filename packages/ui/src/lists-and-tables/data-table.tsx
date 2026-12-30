import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { DataTableGrid } from './data-table-grid'
import {
  type DataTableRow,
  type DataTableSettings,
  SharedDataTable,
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
export type { DataTableWords } from './data-table-words'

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
  const styles = useStyles(createStyles)
  const state = useDataTableState(settings)

  return (
    <Entrance preset={entrance} style={[styles.table, style]}>
      <SharedDataTable value={state}>
        {children ?? <WholeTable />}
      </SharedDataTable>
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
  const styles = useStyles(createStyles)
  const table = useDataTable()
  const { words, shownPage, isPaged, knownCount } = table

  function turnBack() {
    table.turnToPage(shownPage.page - 1)
  }

  function turnForward() {
    table.turnToPage(shownPage.page + 1)
  }

  if (table.view != 'rows') {
    return <View style={[styles.footer, style]} />
  }

  const count = writeCount(knownCount, table)
  let place = words.rows(count)

  // After an error the rows are still those of another page.
  if (isPaged && table.status != 'error') {
    const from = writeCount(shownPage.from, table)
    const to = writeCount(shownPage.to, table)

    place = words.range(from, to, count)
  }

  return (
    <View style={[styles.footer, style]}>
      <Text aria-live="polite" style={styles.place}>
        {place}
      </Text>

      {isPaged && (
        <View style={styles.turns}>
          <ToolButton
            disabled={shownPage.page <= 1}
            icon="chevron-left"
            isLabelShown={false}
            label={words.previousPage}
            onPress={turnBack}
          />
          <ToolButton
            disabled={shownPage.page >= shownPage.pageCount}
            icon="chevron-right"
            isLabelShown={false}
            label={words.nextPage}
            onPress={turnForward}
          />
        </View>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
