// How a table works. How it looks is in table.tsx.
import {
  Children,
  createContext,
  type ElementType,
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

import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { placeCells, TableColumns, useTableColumn } from './columns'

type TableSize = 'md' | 'sm'
type TableVariant = 'default' | 'divided' | 'striped'
type TableSection = 'header' | 'body' | 'footer'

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
const SharedSection = createContext<TableSection>('body')
const SharedRowPlace = createContext<RowPlace | null>(null)

export interface TableProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  size?: TableSize
  variant?: TableVariant
  entrance?: EntrancePreset
}

interface TableFrameProps extends TableProps {
  // Children of this kind stay under the table and don't scroll with it.
  captionKind: ElementType
  scrollerStyle: StyleProp<ViewStyle>
  scrolledStyle: StyleProp<ViewStyle>
  rowsStyle: StyleProp<ViewStyle>
}

export function TableFrame({
  children,
  style,
  size = 'md',
  variant = 'default',
  entrance,
  captionKind,
  scrollerStyle,
  scrolledStyle,
  rowsStyle,
}: TableFrameProps) {
  const [tableWidth, setTableWidth] = useState(0)
  const parts = Children.toArray(children)

  function isCaption(part: ReactNode) {
    return isValidElement(part) && part.type == captionKind
  }

  const captions = parts.filter(isCaption)
  const rows = parts.filter(function isPartOfRows(part) {
    return isCaption(part) == false
  })

  function rememberWidth(event: LayoutChangeEvent) {
    setTableWidth(event.nativeEvent.layout.width)
  }

  // Columns that need more room scroll sideways.
  return (
    <SharedSettings value={{ size, variant }}>
      <Entrance preset={entrance} style={style}>
        <ScrollView
          contentContainerStyle={scrolledStyle}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          style={scrollerStyle}
          onLayout={rememberWidth}
        >
          <TableColumns tableWidth={tableWidth}>
            <View role="table" style={rowsStyle}>
              {rows}
            </View>
          </TableColumns>
        </ScrollView>
        {captions}
      </Entrance>
    </SharedSettings>
  )
}

export interface TablePartProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface TableRowGroupProps extends TablePartProps {
  section: 'header' | 'footer'
}

export function TableRowGroup({
  section,
  children,
  style,
}: TableRowGroupProps) {
  return (
    <SharedSection value={section}>
      <View role="rowgroup" style={style}>
        {children}
      </View>
    </SharedSection>
  )
}

export function TableBodyRows({ children, style }: TablePartProps) {
  const rows = Children.toArray(children)

  return (
    <SharedSection value="body">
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
    </SharedSection>
  )
}

function readRowKey(row: ReactNode, index: number) {
  if (isValidElement(row) && row.key != null) {
    return row.key
  }

  return index
}

export interface TableRowProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  selected?: boolean
  index?: number
  last?: boolean
}

interface TableRowFrameProps extends TableRowProps {
  rowStyle: StyleProp<ViewStyle>
  looks: RowLookStyles
  selectedMark: ReactNode
}

export function TableRowFrame({
  children,
  style,
  selected = false,
  index,
  last,
  rowStyle,
  looks,
  selectedMark,
}: TableRowFrameProps) {
  const { variant } = useContext(SharedSettings)
  const section = useContext(SharedSection)
  const place = useContext(SharedRowPlace)
  const rowLooks = pickRowLooks(
    {
      look: variant,
      isFooter: section == 'footer',
      isSelected: selected,
      place: index ?? place?.index,
      isLast: last ?? place?.isLast ?? false,
    },
    looks,
  )

  return (
    <View
      aria-selected={selected}
      role="row"
      style={[rowStyle, rowLooks, style]}
    >
      {placeCells(children)}
      {selected && selectedMark}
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

interface RowLookStyles {
  dividedRow: ViewStyle
  stripe: ViewStyle
  selectedRow: ViewStyle
}

export function pickRowLooks(
  { look, isFooter, isSelected, place, isLast }: RowState,
  styles: RowLookStyles,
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

export function useIsSmallTable() {
  const { size } = useContext(SharedSettings)

  return size == 'sm'
}

export function useIsTableFooter() {
  return useContext(SharedSection) == 'footer'
}

export interface TableCellProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface CellFrameProps extends TableCellProps {
  role: 'cell' | 'columnheader'
  cellStyle: StyleProp<ViewStyle>
  // For a cell the app gave a width.
  ownWidthStyle: StyleProp<ViewStyle>
  wordsStyle: StyleProp<TextStyle>
}

export function CellFrame({
  role,
  children,
  style,
  cellStyle,
  ownWidthStyle,
  wordsStyle,
}: CellFrameProps) {
  const { columnLook, measureCell } = useTableColumn(style)
  const { width } = StyleSheet.flatten(style) ?? {}

  return (
    <View
      role={role}
      style={[cellStyle, width != null && ownWidthStyle, style, columnLook]}
      onLayout={measureCell}
    >
      {showCellWords(children, wordsStyle)}
    </View>
  )
}

// A phone only draws words inside a Text.
function showCellWords(children: ReactNode, wordsStyle: StyleProp<TextStyle>) {
  const parts = Children.toArray(children)
  const hasOnlyWords = parts.every(function isWord(part) {
    return typeof part == 'string' || typeof part == 'number'
  })

  if (hasOnlyWords) {
    return <Text style={wordsStyle}>{children}</Text>
  }

  return children
}
