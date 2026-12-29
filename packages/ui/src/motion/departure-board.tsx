import {
  I18nManager,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text } from '../design/text'
import {
  boardColors,
  type DepartureBoardSize,
  FlapCell,
} from './departure-board-cell'
import {
  type CellAlign,
  fillCells,
  pickCellAlign,
  readsRightToLeft,
} from './departure-board-drum'

export type { DepartureBoardSize }

export interface DepartureBoardColumn {
  cells: number
  title?: string
  label?: string
  align?: CellAlign
  accent?: boolean
}

interface DepartureBoardProps {
  columns: readonly DepartureBoardColumn[]
  rows: readonly (readonly string[])[]
  label?: string
  size?: DepartureBoardSize
  style?: StyleProp<ViewStyle>
}

interface TitlesProps {
  columns: readonly DepartureBoardColumn[]
  size: DepartureBoardSize
}

interface BoardRowProps {
  columns: readonly DepartureBoardColumn[]
  texts: readonly string[]
  position: number
  size: DepartureBoardSize
}

interface BoardWordProps {
  column: DepartureBoardColumn
  text: string
  rowPosition: number
  size: DepartureBoardSize
}

interface BoardSize {
  cellWidth: number
  columnGap: number
  rowGap: number
  padding: number
  title: number
}

export function DepartureBoard({
  columns,
  rows,
  label,
  size = 'md',
  style,
}: DepartureBoardProps) {
  const looks = useLooks(describeLooks)[size]
  const fullWidth = { width: measureBoard(columns, size) }
  const hasTitles = columns.some(function hasTitle(column) {
    return column.title != null
  })

  return (
    <View
      aria-label={label}
      role="list"
      style={[looks.board, fullWidth, style]}
    >
      {hasTitles && <Titles columns={columns} size={size} />}

      {[...rows.entries()].map(function showRow([position, texts]) {
        return (
          <BoardRow
            columns={columns}
            key={position}
            position={position}
            size={size}
            texts={texts}
          />
        )
      })}
    </View>
  )
}

function Titles({ columns, size }: TitlesProps) {
  const looks = useLooks(describeLooks)[size]

  return (
    <View aria-hidden style={looks.row}>
      {[...columns.entries()].map(function showTitle([position, column]) {
        return (
          <View key={position} style={describeWidth(column)}>
            <View
              style={[
                looks.titlePlace,
                column.align == 'end' && looks.titlePlaceAtEnd,
              ]}
            >
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={looks.title}
              >
                {column.title}
              </Text>
            </View>
          </View>
        )
      })}
    </View>
  )
}

function BoardRow({ columns, texts, position, size }: BoardRowProps) {
  const looks = useLooks(describeLooks)[size]

  return (
    <View role="listitem">
      <View aria-hidden style={looks.row}>
        {[...columns.entries()].map(function showWord([
          columnPosition,
          column,
        ]) {
          return (
            <BoardWord
              column={column}
              key={columnPosition}
              rowPosition={position}
              size={size}
              text={texts[columnPosition] ?? ''}
            />
          )
        })}
      </View>

      <Text
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        style={looks.spokenText}
      >
        {describeRow(columns, texts)}
      </Text>
    </View>
  )
}

function BoardWord({ column, text, rowPosition, size }: BoardWordProps) {
  const looks = useLooks(describeLooks)[size]
  const isBoardRightToLeft = useIsRightToLeft()
  const isTextRightToLeft = readsRightToLeft(text)

  const align = pickCellAlign({
    align: column.align ?? 'start',
    isTextRightToLeft,
    isBoardRightToLeft,
  })

  const letters = fillCells({ text, cells: column.cells, align })
  const rowWait = rowPosition * ROW_LAG_MILLISECONDS

  return (
    <View
      dir={pickWebDirection(isTextRightToLeft)}
      style={[
        looks.word,
        describeWidth(column),
        pickPhoneDirection(isTextRightToLeft),
      ]}
    >
      {[...letters.entries()].map(function showCell([position, letter]) {
        return (
          <FlapCell
            accent={column.accent == true}
            key={position}
            letter={letter}
            size={size}
            waitMilliseconds={rowWait + position * CELL_LAG_MILLISECONDS}
          />
        )
      })}
    </View>
  )
}

// Every word starts by itself, so a change in the last column shows at once.
const CELL_LAG_MILLISECONDS = 45
const ROW_LAG_MILLISECONDS = 60
const BOARD_EDGE = 1

const boardSizes: Record<DepartureBoardSize, BoardSize> = {
  sm: { cellWidth: 14, columnGap: 8, rowGap: 5, padding: 10, title: 10 },
  md: { cellWidth: 21, columnGap: 12, rowGap: 7, padding: 14, title: 12 },
  lg: { cellWidth: 34, columnGap: 18, rowGap: 10, padding: 18, title: 14 },
}

function countCells(columns: readonly DepartureBoardColumn[]): number {
  let cellCount = 0

  for (const column of columns) {
    cellCount += column.cells
  }

  return cellCount
}

// The cells have a full width, and get narrower together on a small screen.
function measureBoard(
  columns: readonly DepartureBoardColumn[],
  size: DepartureBoardSize,
): number {
  const { cellWidth, columnGap, padding } = boardSizes[size]
  const cellsWidth = countCells(columns) * cellWidth
  const gapsWidth = (columns.length - 1) * columnGap
  const edgesWidth = (padding + BOARD_EDGE) * 2

  return cellsWidth + gapsWidth + edgesWidth
}

function describeWidth(column: DepartureBoardColumn): ViewStyle {
  return { flexGrow: column.cells, flexBasis: 0, minWidth: 0 }
}

function describeRow(
  columns: readonly DepartureBoardColumn[],
  texts: readonly string[],
): string {
  const words: string[] = []

  for (const [position, column] of columns.entries()) {
    const text = texts[position] ?? ''
    const columnName = column.label ?? column.title ?? ''

    if (text.trim() != '') {
      words.push(`${columnName} ${text}`.trim())
    }
  }

  return words.join(', ')
}

function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

// Letters keep their own reading direction on every board. A phone reads it
// from the style, and the web from `dir`.
function pickWebDirection(isRightToLeft: boolean): 'ltr' | 'rtl' {
  if (isRightToLeft) {
    return 'rtl'
  }

  return 'ltr'
}

function pickPhoneDirection(isRightToLeft: boolean): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: pickWebDirection(isRightToLeft) }
}

function describeLooks(design: Design) {
  return {
    sm: describeSizeLooks(design, boardSizes.sm),
    md: describeSizeLooks(design, boardSizes.md),
    lg: describeSizeLooks(design, boardSizes.lg),
  }
}

function describeSizeLooks(design: Design, boardSize: BoardSize) {
  const looks = StyleSheet.create({
    board: {
      maxWidth: '100%',
      gap: boardSize.rowGap,
      padding: boardSize.padding,
      borderWidth: BOARD_EDGE,
      borderColor: boardColors.housingEdge,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: boardColors.housing,
      boxShadow:
        'inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.2), 0 10px 24px rgba(0, 0, 0, 0.14)',
    },
    row: {
      flexDirection: 'row',
      gap: boardSize.columnGap,
    },
    title: {
      color: boardColors.title,
      fontSize: boardSize.title,
      fontWeight: '500',
      lineHeight: boardSize.title + 4,
      paddingHorizontal: 1,
    },
    // A title over few cells may run into the gap beside its column.
    titlePlace: {
      alignItems: 'flex-start',
      marginEnd: -boardSize.columnGap,
    },
    titlePlaceAtEnd: {
      alignItems: 'flex-end',
      marginStart: -boardSize.columnGap,
      marginEnd: 0,
    },
    word: {
      flexDirection: 'row',
    },
    // Lies over the flaps, so a screen reader finds the row where it is drawn.
    spokenText: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      color: design.transparent,
      userSelect: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
