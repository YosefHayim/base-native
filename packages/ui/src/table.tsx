import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
} from 'react'
import {
  ScrollView,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { ScrollFade, useScrollFade } from './scroll-fade'
import { placeCells, TableColumns, useTableColumn } from './table-columns'
import { Text } from './text'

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

const sharedSettings = createContext<TableSettings>({
  size: 'md',
  variant: 'default',
})
const sharedPart = createContext<TablePart>('body')
const sharedRowPlace = createContext<RowPlace | null>(null)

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
  const looks = useLooks(describeLooks)
  const parts = Children.toArray(children)
  const captions = parts.filter(isCaption)
  const rows = parts.filter(function isPartOfRows(part) {
    return isCaption(part) == false
  })

  return (
    <sharedSettings.Provider value={{ size, variant }}>
      <Entrance preset={entrance} style={[looks.table, style]}>
        <TableScroller>{rows}</TableScroller>
        {captions}
      </Entrance>
    </sharedSettings.Provider>
  )
}

// Columns that need more room scroll sideways, and fade where they go on.
function TableScroller({ children }: { children: ReactNode }) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const track = useScrollFade('horizontal')

  return (
    <ScrollFade entrance="none" fadeColor={design.background} track={track}>
      <ScrollView
        contentContainerStyle={looks.scrolled}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        style={looks.scroller}
        {...track.listProps}
      >
        <TableColumns tableWidth={track.windowLength}>
          <View role="table" style={looks.rows}>
            {children}
          </View>
        </TableColumns>
      </ScrollView>
    </ScrollFade>
  )
}

interface TablePartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TableHeader({ children, style }: TablePartProps) {
  const looks = useLooks(describeLooks)

  return (
    <sharedPart.Provider value="header">
      <View role="rowgroup" style={[looks.header, style]}>
        {children}
      </View>
    </sharedPart.Provider>
  )
}

export function TableBody({ children, style }: TablePartProps) {
  const rows = Children.toArray(children)

  return (
    <sharedPart.Provider value="body">
      <View role="rowgroup" style={style}>
        {rows.map(function placeRow(row, index) {
          const isLast = index == rows.length - 1

          return (
            <sharedRowPlace.Provider
              key={readRowKey(row, index)}
              value={{ index, isLast }}
            >
              {row}
            </sharedRowPlace.Provider>
          )
        })}
      </View>
    </sharedPart.Provider>
  )
}

export function TableFooter({ children, style }: TablePartProps) {
  const looks = useLooks(describeLooks)

  return (
    <sharedPart.Provider value="footer">
      <View role="rowgroup" style={[looks.footer, style]}>
        {children}
        <View style={looks.closingLine} />
      </View>
    </sharedPart.Provider>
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
  const looks = useLooks(describeLooks)
  const { variant } = useContext(sharedSettings)
  const part = useContext(sharedPart)
  const place = useContext(sharedRowPlace)
  const rowLooks = pickRowLooks(
    {
      look: variant,
      isFooter: part == 'footer',
      isSelected: selected,
      place: index ?? place?.index,
      isLast: last ?? place?.isLast ?? false,
    },
    looks,
  )

  return (
    <View
      accessibilityState={{ selected }}
      role="row"
      style={[looks.row, rowLooks, style]}
    >
      {placeCells(children)}
      {selected && <View style={looks.selectedMark} />}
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
  looks: Looks,
): ViewStyle[] {
  const rowLooks: ViewStyle[] = []
  const isBodyRow = isFooter == false && place != null

  if (isBodyRow && look == 'divided' && isLast == false) {
    rowLooks.push(looks.dividedRow)
  }

  if (isBodyRow && look == 'striped' && place % 2 == 1) {
    rowLooks.push(looks.stripe)
  }

  if (isSelected) {
    rowLooks.push(looks.selectedRow)
  }

  return rowLooks
}

interface TableCellProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TableHead({ children, style }: TableCellProps) {
  const looks = useLooks(describeLooks)

  return (
    <CellFrame role="columnheader" style={style}>
      {showCellWords(children, looks.headWords)}
    </CellFrame>
  )
}

export function TableCell({ children, style }: TableCellProps) {
  const looks = useLooks(describeLooks)
  const part = useContext(sharedPart)

  return (
    <CellFrame role="cell" style={style}>
      {showCellWords(children, [
        looks.words,
        part == 'footer' && looks.totalWords,
      ])}
    </CellFrame>
  )
}

interface CellFrameProps extends TableCellProps {
  role: 'cell' | 'columnheader'
}

function CellFrame({ role, children, style }: CellFrameProps) {
  const looks = useLooks(describeLooks)
  const { size } = useContext(sharedSettings)
  const { columnLook, measureCell } = useTableColumn(style)
  const { width } = StyleSheet.flatten(style) ?? {}

  return (
    <View
      role={role}
      style={[
        looks.cell,
        size == 'sm' && looks.smallCell,
        width != null && looks.cellWithOwnWidth,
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
  const looks = useLooks(describeLooks)
  const { size } = useContext(sharedSettings)

  return (
    <Text
      style={[looks.caption, size == 'sm' && looks.captionOfSmallTable, style]}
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

export function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      flex: 1,
      minWidth: 72,
      minHeight: design.controlHeight + design.actionGap,
      justifyContent: 'center',
      alignItems: 'flex-start',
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

prepareLooks(describeLooks)
