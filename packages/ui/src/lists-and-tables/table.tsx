import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { placeCells, TableColumns, useTableColumn } from './table-columns'

type TableSize = 'md' | 'sm'
type TableVariant = 'default' | 'divided' | 'striped'
type TablePart = 'header' | 'body' | 'footer'

interface TableSettings {
  size: TableSize
  variant: TableVariant
}

interface RowPlace {
  index: number
  isLast: boolean
}

const SharedSettings = createContext<TableSettings>({
  size: 'md',
  variant: 'default',
})
const SharedPart = createContext<TablePart>('body')
const SharedRowPlace = createContext<RowPlace | null>(null)

interface TableProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  size?: TableSize
  variant?: TableVariant
  entrance?: EntrancePreset
}

export function Table({
  children,
  style,
  size = 'md',
  variant = 'default',
  entrance,
}: TableProps) {
  const styles = useStyles(createStyles)
  const parts = Children.toArray(children)
  const captions = parts.filter(isCaption)
  const rows = parts.filter(function isPartOfRows(part) {
    return isCaption(part) == false
  })

  return (
    <SharedSettings value={{ size, variant }}>
      <Entrance preset={entrance} style={[styles.table, style]}>
        <TableScroller>{rows}</TableScroller>
        {captions}
      </Entrance>
    </SharedSettings>
  )
}

// Columns that need more room scroll sideways.
function TableScroller({ children }: { children: ReactNode }) {
  const styles = useStyles(createStyles)
  const [tableWidth, setTableWidth] = useState(0)

  function rememberWidth(event: LayoutChangeEvent) {
    setTableWidth(event.nativeEvent.layout.width)
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scrolled}
      horizontal={true}
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      onLayout={rememberWidth}
    >
      <TableColumns tableWidth={tableWidth}>
        <View role="table" style={styles.rows}>
          {children}
        </View>
      </TableColumns>
    </ScrollView>
  )
}

interface TablePartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TableHeader({ children, style }: TablePartProps) {
  const styles = useStyles(createStyles)

  return (
    <SharedPart value="header">
      <View role="rowgroup" style={[styles.header, style]}>
        {children}
      </View>
    </SharedPart>
  )
}

export function TableBody({ children, style }: TablePartProps) {
  const rows = Children.toArray(children)

  return (
    <SharedPart value="body">
      <View role="rowgroup" style={style}>
        {rows.map(function placeRow(row, index) {
          const isLast = index == rows.length - 1

          return (
            <SharedRowPlace
              key={readRowKey(row, index)}
              value={{ index, isLast }}
            >
              {row}
            </SharedRowPlace>
          )
        })}
      </View>
    </SharedPart>
  )
}

export function TableFooter({ children, style }: TablePartProps) {
  const styles = useStyles(createStyles)

  return (
    <SharedPart value="footer">
      <View role="rowgroup" style={[styles.footer, style]}>
        {children}
        <View style={styles.closingLine} />
      </View>
    </SharedPart>
  )
}

interface TableRowProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  selected?: boolean
  index?: number
  last?: boolean
}

export function TableRow({
  children,
  style,
  selected = false,
  index,
  last,
}: TableRowProps) {
  const styles = useStyles(createStyles)
  const { variant } = useContext(SharedSettings)
  const part = useContext(SharedPart)
  const place = useContext(SharedRowPlace)
  const rowLooks = pickRowLooks(
    {
      look: variant,
      isFooter: part == 'footer',
      isSelected: selected,
      place: index ?? place?.index,
      isLast: last ?? place?.isLast ?? false,
    },
    styles,
  )

  return (
    <View
      aria-selected={selected}
      role="row"
      style={[styles.row, rowLooks, style]}
    >
      {placeCells(children)}
      {selected && <View style={styles.selectedMark} />}
    </View>
  )
}

interface RowState {
  look: TableVariant
  isFooter: boolean
  isSelected: boolean
  // Counted from 0. Rows of the header and the footer have none.
  place: number | undefined
  isLast: boolean
}

export function pickRowLooks(
  { look, isFooter, isSelected, place, isLast }: RowState,
  styles: Styles,
): ViewStyle[] {
  const rowLooks: ViewStyle[] = []
  const isBodyRow = isFooter == false && place != null

  if (isBodyRow && look == 'divided' && isLast == false) {
    rowLooks.push(styles.dividedRow)
  }

  if (isBodyRow && look == 'striped' && place % 2 == 1) {
    rowLooks.push(styles.stripe)
  }

  if (isSelected) {
    rowLooks.push(styles.selectedRow)
  }

  return rowLooks
}

interface TableCellProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TableHead({ children, style }: TableCellProps) {
  const styles = useStyles(createStyles)

  return (
    <CellFrame role="columnheader" style={style}>
      {showCellWords(children, styles.headWords)}
    </CellFrame>
  )
}

export function TableCell({ children, style }: TableCellProps) {
  const styles = useStyles(createStyles)
  const part = useContext(SharedPart)

  return (
    <CellFrame role="cell" style={style}>
      {showCellWords(children, [
        styles.words,
        part == 'footer' && styles.totalWords,
      ])}
    </CellFrame>
  )
}

interface CellFrameProps extends TableCellProps {
  role: 'cell' | 'columnheader'
}

function CellFrame({ role, children, style }: CellFrameProps) {
  const styles = useStyles(createStyles)
  const { size } = useContext(SharedSettings)
  const { columnLook, measureCell } = useTableColumn(style)
  const { width } = StyleSheet.flatten(style) ?? {}

  return (
    <View
      role={role}
      style={[
        styles.cell,
        size == 'sm' && styles.smallCell,
        width != null && styles.cellWithOwnWidth,
        style,
        columnLook,
      ]}
      onLayout={measureCell}
    >
      {children}
    </View>
  )
}

interface TableCaptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function TableCaption({ children, style }: TableCaptionProps) {
  const styles = useStyles(createStyles)
  const { size } = useContext(SharedSettings)

  return (
    <Text
      style={[
        styles.caption,
        size == 'sm' && styles.captionOfSmallTable,
        style,
      ]}
    >
      {children}
    </Text>
  )
}

function isCaption(part: ReactNode): boolean {
  return isValidElement(part) && part.type == TableCaption
}

function readRowKey(row: ReactNode, index: number) {
  if (isValidElement(row) && row.key != null) {
    return row.key
  }

  return index
}

// A phone only draws words inside a Text.
function showCellWords(children: ReactNode, wordsLook: StyleProp<TextStyle>) {
  const parts = Children.toArray(children)
  const hasOnlyWords = parts.every(function isWord(part) {
    return typeof part == 'string' || typeof part == 'number'
  })

  if (hasOnlyWords) {
    return <Text style={wordsLook}>{children}</Text>
  }

  return children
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

type Styles = ReturnType<typeof createStyles>

prepareStyles(createStyles)
