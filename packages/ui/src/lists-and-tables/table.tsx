import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, type TextStyle, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  CellFrame,
  TableBodyRows,
  type TableCellProps,
  TableFrame,
  type TablePartProps,
  type TableProps,
  TableRowFrame,
  TableRowGroup,
  type TableRowProps,
  useIsSmallTable,
  useIsTableFooter,
} from './table-parts'

export { pickRowLooks } from './table-parts'

export function Table({ style, ...settings }: TableProps) {
  const styles = useStyles(createStyles)

  return (
    <TableFrame
      {...settings}
      captionKind={TableCaption}
      style={[styles.table, style]}
      scrollerStyle={styles.scroller}
      scrolledStyle={styles.scrolled}
      rowsStyle={styles.rows}
    />
  )
}

export function TableHeader({ children, style }: TablePartProps) {
  const styles = useStyles(createStyles)

  return (
    <TableRowGroup section="header" style={[styles.header, style]}>
      {children}
    </TableRowGroup>
  )
}

export function TableBody(settings: TablePartProps) {
  return <TableBodyRows {...settings} />
}

export function TableFooter({ children, style }: TablePartProps) {
  const styles = useStyles(createStyles)

  return (
    <TableRowGroup section="footer" style={[styles.footer, style]}>
      {children}
      <View style={styles.closingLine} />
    </TableRowGroup>
  )
}

export function TableRow(settings: TableRowProps) {
  const styles = useStyles(createStyles)

  const looks = {
    dividedRow: styles.dividedRow,
    stripe: styles.stripe,
    selectedRow: styles.selectedRow,
  }

  return (
    <TableRowFrame
      {...settings}
      rowStyle={styles.row}
      looks={looks}
      selectedMark={<View style={styles.selectedMark} />}
    />
  )
}

export function TableHead(settings: TableCellProps) {
  const styles = useStyles(createStyles)
  const isSmall = useIsSmallTable()

  return (
    <CellFrame
      {...settings}
      role="columnheader"
      cellStyle={[styles.cell, isSmall && styles.smallCell]}
      ownWidthStyle={styles.cellWithOwnWidth}
      wordsStyle={styles.headWords}
    />
  )
}

export function TableCell(settings: TableCellProps) {
  const styles = useStyles(createStyles)
  const isSmall = useIsSmallTable()
  const isTotal = useIsTableFooter()

  return (
    <CellFrame
      {...settings}
      role="cell"
      cellStyle={[styles.cell, isSmall && styles.smallCell]}
      ownWidthStyle={styles.cellWithOwnWidth}
      wordsStyle={[styles.words, isTotal && styles.totalWords]}
    />
  )
}

interface TableCaptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function TableCaption({ children, style }: TableCaptionProps) {
  const styles = useStyles(createStyles)
  const isSmall = useIsSmallTable()

  return (
    <Text
      style={[styles.caption, isSmall && styles.captionOfSmallTable, style]}
    >
      {children}
    </Text>
  )
}

const OPENING_LINE = 1.5

export function createStyles(design: Design) {
  const styles = StyleSheet.create({
    table: {
      alignSelf: 'stretch',
      gap: design.dialogGap,
      minWidth: 0,
    },
    scroller: {
      flexGrow: 0,
    },
    scrolled: {
      flexGrow: 1,
    },
    rows: {
      flexGrow: 1,
      flexShrink: 0,
    },
    // Like an account book: one strong line opens the table, and two thin ones
    // close it under the total.
    header: {
      borderBottomWidth: OPENING_LINE,
      borderBottomColor: design.foreground,
    },
    footer: {
      paddingBottom: 3,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: design.foreground,
    },
    closingLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 2,
      height: 1,
      backgroundColor: design.foreground,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    dividedRow: {
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    stripe: {
      backgroundColor: design.accent,
    },
    selectedRow: {
      backgroundColor: design.secondary,
    },
    // As one marks a line in the margin of a book.
    selectedMark: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      width: 3,
      backgroundColor: design.chosenControl,
    },
    cell: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 72,
      minHeight: design.controlHeight + design.actionGap,
      justifyContent: 'center',
      paddingHorizontal: design.actionGap,
      paddingVertical: design.actionGap,
    },
    smallCell: {
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.captionGap,
      paddingVertical: design.captionGap,
    },
    cellWithOwnWidth: {
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: 'auto',
      minWidth: 0,
    },
    headWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    words: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    totalWords: {
      fontWeight: '600',
    },
    caption: {
      paddingHorizontal: design.actionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    captionOfSmallTable: {
      paddingHorizontal: design.captionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
