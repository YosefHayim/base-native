// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  type ReactElement,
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
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { placeCells, TableColumns, useTableColumn } from './table-columns'

type TableSize = 'md' | 'sm'

type TableVariant = 'default' | 'divided' | 'striped'

interface TableShare {
  size: TableSize
  look: TableVariant
  isFooter?: boolean
}

interface CellLabelProps {
  children: ReactNode
  labelLook: StyleProp<TextStyle>
}

interface TableRowProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  selected?: boolean
  index?: number
  last?: boolean
}

interface RowState {
  look: TableVariant
  isFooter: boolean
  isSelected: boolean
  place: number | undefined
  isLast: boolean
}

interface LinedChild {
  child: ReactNode
  index: number
  lastIndex: number
}

interface PlacedLine {
  child: ReactElement<TableRowProps>
  index: number
  lastIndex: number
}

interface TableProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  size?: TableSize
  variant?: TableVariant
  entrance?: EntrancePreset
}

interface TableHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TableBodyProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TableFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TableHeadProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TableCellProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TableCaptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

function CellLabel({ children, labelLook }: CellLabelProps) {
  const isPlainWords =
    typeof children == 'string' || typeof children == 'number'

  if (isPlainWords) {
    return <Text style={labelLook}>{children}</Text>
  }

  return children
}

export function Table({
  children,
  style,
  size = 'md',
  variant = 'default',
  entrance,
}: TableProps) {
  const looks = useLooks(describeLooks)
  const share = { look: variant, size }
  const scrollLook = [looks.scroll, style]
  const [tableWidth, setTableWidth] = useState(0)

  function measureTable(event: LayoutChangeEvent) {
    setTableWidth(event.nativeEvent.layout.width)
  }

  return (
    <Entrance preset={entrance} style={scrollLook}>
      <sharedTable.Provider value={share}>
        <ScrollView
          contentContainerStyle={looks.scrollContent}
          horizontal
          style={looks.scroll}
          onLayout={measureTable}
        >
          <TableColumns tableWidth={tableWidth}>
            <View role="table" style={looks.column}>
              {children}
            </View>
          </TableColumns>
        </ScrollView>
      </sharedTable.Provider>
    </Entrance>
  )
}

export function TableHeader({ children, style }: TableHeaderProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View role="rowgroup">{children}</View>
  }

  return (
    <View role="rowgroup" style={style}>
      {children}
    </View>
  )
}

export function TableBody({ children, style }: TableBodyProps) {
  const share = useContext(sharedTable)
  const linedChildren = readBodyChildren(children, share.look)
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View role="rowgroup">{linedChildren}</View>
  }

  return (
    <View role="rowgroup" style={style}>
      {linedChildren}
    </View>
  )
}

export function TableFooter({ children, style }: TableFooterProps) {
  const looks = useLooks(describeLooks)
  const share = useContext(sharedTable)
  const footerShare = { ...share, isFooter: true }

  return (
    <View role="rowgroup" style={[looks.footer, style]}>
      <sharedTable.Provider value={footerShare}>
        {children}
      </sharedTable.Provider>
    </View>
  )
}

export function TableRow({
  children,
  style,
  selected = false,
  index,
  last: isLast = false,
}: TableRowProps) {
  const looks = useLooks(describeLooks)
  const share = useContext(sharedTable)
  const rowLooks = pickRowLooks(
    {
      look: share.look,
      isFooter: share.isFooter == true,
      isSelected: selected,
      place: index,
      isLast,
    },
    looks,
  )

  return (
    <View role="row" style={[rowLooks, style]}>
      {placeCells(children)}
    </View>
  )
}

export function pickRowLooks(
  row: RowState,
  looks: Looks,
): StyleProp<ViewStyle> {
  let chrome = pickLineChrome(row.look, row.isLast, looks)

  // The footer already draws the one line above its rows.
  if (row.isFooter) {
    chrome = looks.lineOpen
  }

  if (row.isSelected) {
    return [chrome, looks.lineSelected]
  }

  if (isFilledBand(row.look, row.place)) {
    return [chrome, looks.lineBand]
  }

  return [chrome]
}

export function TableHead({ children, style }: TableHeadProps) {
  const looks = useLooks(describeLooks)
  const share = useContext(sharedTable)
  const headLook = pickHeadLook(share.size, looks)
  const { columnLook, measureCell } = useTableColumn(style)

  return (
    <View
      role="columnheader"
      style={[headLook, pickColumnShare(style, looks), style, columnLook]}
      onLayout={measureCell}
    >
      <CellLabel labelLook={looks.headLabel}>{children}</CellLabel>
    </View>
  )
}

export function TableCell({ children, style }: TableCellProps) {
  const looks = useLooks(describeLooks)
  const share = useContext(sharedTable)
  const cellLook = pickCellLook(share.size, looks)
  const labelLook = [looks.cellLabel, share.isFooter && looks.footerLabel]
  const { columnLook, measureCell } = useTableColumn(style)

  return (
    <View
      role="cell"
      style={[cellLook, pickColumnShare(style, looks), style, columnLook]}
      onLayout={measureCell}
    >
      <CellLabel labelLook={labelLook}>{children}</CellLabel>
    </View>
  )
}

export function TableCaption({ children, style }: TableCaptionProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.caption, style]}>{children}</Text>
}

const tableBorderWidth = 1
const smallCellPadding = 2
const narrowestColumn = 72

// A column the caller gave a width keeps it. The others share the row evenly,
// so headings and cells line up.
function pickColumnShare(style: StyleProp<ViewStyle>, looks: Looks) {
  const callerLook = StyleSheet.flatten(style)

  if (callerLook?.width != null) {
    return null
  }

  return looks.sharedColumn
}

export function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    scroll: {
      width: '100%',
      alignSelf: 'stretch',
    },
    scrollContent: {
      flexGrow: 1,
    },
    column: {
      width: '100%',
      flexDirection: 'column',
    },
    sharedColumn: {
      flexBasis: 0,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: narrowestColumn,
    },
    footer: {
      borderTopWidth: tableBorderWidth,
      borderTopColor: design.border,
      // Sits on the last row's line, so the two never draw as a double line.
      marginTop: -tableBorderWidth,
    },
    footerLabel: {
      fontWeight: '600',
    },
    line: {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: tableBorderWidth,
      borderBottomColor: design.border,
    },
    lineOpen: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    lineSelected: {
      backgroundColor: design.secondary,
    },
    lineBand: {
      backgroundColor: design.secondary,
    },
    head: {
      height: design.controlHeightLarge,
      paddingHorizontal: design.actionGap,
      justifyContent: 'center',
    },
    headSmall: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.captionGap,
      justifyContent: 'center',
    },
    headLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    cell: {
      padding: design.actionGap,
    },
    cellSmall: {
      paddingHorizontal: design.captionGap,
      paddingVertical: smallCellPadding,
    },
    cellLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    caption: {
      marginTop: design.dialogGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickHeadLook(size: TableSize, looks: Looks): StyleProp<ViewStyle> {
  switch (size) {
    case 'md':
      return looks.head

    case 'sm':
      return looks.headSmall
  }
}

function pickCellLook(size: TableSize, looks: Looks): StyleProp<ViewStyle> {
  switch (size) {
    case 'md':
      return looks.cell

    case 'sm':
      return looks.cellSmall
  }
}

// Divided omits the trailing line so the rule sits only between rows.
function pickDividedChrome(
  isLast: boolean,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isTrailingOpen = isLast

  if (isTrailingOpen) {
    return looks.lineOpen
  }

  return looks.line
}

function pickLineChrome(
  look: TableVariant,
  isLast: boolean,
  looks: Looks,
): StyleProp<ViewStyle> {
  switch (look) {
    case 'default':
      return looks.line

    case 'striped':
      return looks.line

    case 'divided':
      return pickDividedChrome(isLast, looks)
  }
}

function isFilledBand(look: TableVariant, place: number | undefined): boolean {
  const isNotStriped = look != 'striped'

  if (isNotStriped) {
    return false
  }

  const isPlaceMissing = place == null

  if (isPlaceMissing) {
    return false
  }

  const remainder = place % 2
  const isOddPlace = remainder == 1

  return isOddPlace
}

function isTableLine(child: ReactNode): child is ReactElement<TableRowProps> {
  return isValidElement(child)
}

function showTableLine(placed: PlacedLine): ReactElement<TableRowProps> {
  const isLast = placed.index == placed.lastIndex

  return cloneElement(placed.child, {
    last: isLast,
    index: placed.index,
  })
}

function showBodyChild(lined: LinedChild): ReactNode {
  if (isTableLine(lined.child)) {
    const placed = {
      child: lined.child,
      index: lined.index,
      lastIndex: lined.lastIndex,
    }

    return showTableLine(placed)
  }

  return lined.child
}

function readLinedChildren(children: ReactNode): ReactNode {
  const childCount = Children.count(children)
  const lastIndex = childCount - 1

  function showChild(child: ReactNode, index: number) {
    const lined = {
      child,
      index,
      lastIndex,
    }

    return showBodyChild(lined)
  }

  return Children.map(children, showChild)
}

function readBodyChildren(children: ReactNode, look: TableVariant): ReactNode {
  const isPlain = look == 'default'

  if (isPlain) {
    return children
  }

  return readLinedChildren(children)
}

const plainTable: TableShare = {
  size: 'md',
  look: 'default',
}

const sharedTable = createContext<TableShare>(plainTable)

prepareLooks(describeLooks)
