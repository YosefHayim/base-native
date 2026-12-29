import {
  createContext,
  memo,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
} from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  Platform,
  Pressable,
  type PressableInstance,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewProps,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { CheckMark } from '../icons/check-mark'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import type { DataTableLine, HeaderCheck } from './data-table-rules'
import { DataTableSlot, useIsScrolledSideways } from './data-table-scroller'
import { CHECK_COLUMN_WIDTH, type ShownColumn } from './data-table-state'

export interface TableRowActions {
  onCheck: (rowId: string, isSpan: boolean) => void
  onOpen: (place: number) => void
  onFocusCell: (row: number, column: number) => void
}

interface DataTableRowLineProps {
  line: DataTableLine
  index: number
  // Counted over all pages, with the headings as the first row.
  rowNumber: number
  columns: readonly ShownColumn[]
  rowHeight: number
  isSelectable: boolean
  isChosen: boolean
  canOpen: boolean
  // Null when the keyboard is in another row.
  activeColumn: number | null
  selectLabel: string
  actions: TableRowActions
}

interface RowFace {
  pressed: boolean
  hovered?: boolean
}

interface LineCellProps {
  column: ShownColumn
  line: DataTableLine
  columnIndex: number
  // A pinned cell is drawn on the row's own color, or the others shine through.
  rowColor: string
  isActive: boolean
  onFocus: () => void
}

interface RowCheckProps {
  checked: HeaderCheck
  isActive: boolean
  label: string
  onFocus: () => void
  onPress: (isSpan: boolean) => void
}

function takeNoWish() {
  return false
}

// True once, for the cell a key has just moved to. A new row that takes this
// place later must not pull the focus out of the search.
export const SharedFocusWish = createContext<() => boolean>(takeNoWish)

export function useCellFocus<Host extends { focus: () => void }>(
  isActive: boolean,
) {
  const cellRef = useRef<Host | null>(null)
  const takeFocusWish = useContext(SharedFocusWish)

  useEffect(function takeTheFocus() {
    if (isActive && takeFocusWish()) {
      cellRef.current?.focus()
    }
  })

  return cellRef
}

export function pickTabIndex(isActive: boolean): 0 | -1 {
  if (isActive) {
    return 0
  }

  return -1
}

// A phone's type list leaves the names of the web out.
export function describeOnWeb(webProps: object): object {
  if (Platform.OS == 'web') {
    return webProps
  }

  return {}
}

export const DataTableRowLine = memo(function DataTableRowLine({
  line,
  index,
  rowNumber,
  columns,
  rowHeight,
  isSelectable,
  isChosen,
  canOpen,
  activeColumn,
  selectLabel,
  actions,
}: DataTableRowLineProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const firstColumn = Number(isSelectable)
  const place = { top: index * rowHeight, height: rowHeight }

  function pickRowColor({ pressed, hovered = false }: RowFace): string {
    if (isChosen) {
      return design.secondary
    }

    if (hovered || (pressed && canOpen)) {
      return design.accent
    }

    return design.background
  }

  function pickRowLook(face: RowFace) {
    return [
      looks.row,
      place,
      index > 0 && looks.rowBelowAnother,
      canOpen && looks.rowOpens,
      { backgroundColor: pickRowColor(face) },
    ]
  }

  function handleOpen() {
    actions.onOpen(line.place)
  }

  // A phone has no shift key. Holding a row chooses everything up to it.
  function handleHold() {
    actions.onCheck(line.id, true)
  }

  function handleCheck(isSpan: boolean) {
    actions.onCheck(line.id, isSpan)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'select') {
      handleCheck(false)
      return
    }

    handleOpen()
  }

  function followCheck() {
    actions.onFocusCell(index, 0)
  }

  function showCells(face: RowFace) {
    const rowColor = pickRowColor(face)

    return (
      <>
        {isSelectable && (
          <DataTableSlot
            grows={false}
            isPinned
            start={0}
            width={CHECK_COLUMN_WIDTH}
          >
            <View
              style={[looks.checkCell, { backgroundColor: rowColor }]}
              {...describeOnWeb({ 'aria-colindex': 1, role: 'gridcell' })}
            >
              <RowCheck
                checked={isChosen}
                isActive={activeColumn == 0}
                label={`${selectLabel} ${readFirstLabel(line, columns)}`}
                onFocus={followCheck}
                onPress={handleCheck}
              />
            </View>
          </DataTableSlot>
        )}

        {columns.map(function showCell(column, columnPlace) {
          const columnIndex = columnPlace + firstColumn

          function followCell() {
            actions.onFocusCell(index, columnIndex)
          }

          return (
            <LineCell
              column={column}
              columnIndex={columnIndex}
              isActive={activeColumn == columnIndex}
              key={column.id}
              line={line}
              rowColor={rowColor}
              onFocus={followCell}
            />
          )
        })}
      </>
    )
  }

  const phoneReading: ViewProps = {
    accessibilityActions: listRowActions(isSelectable, canOpen, selectLabel),
    accessibilityLabel: readWholeRow(line, columns),
    accessibilityState: { selected: isChosen },
    onAccessibilityAction: handleAccessibilityAction,
  }

  return (
    <Pressable
      accessible={Platform.OS != 'web'}
      focusable={false}
      onPress={handleOpen}
      style={pickRowLook}
      {...(Platform.OS != 'web' && phoneReading)}
      {...(Platform.OS != 'web' && isSelectable && { onLongPress: handleHold })}
      {...describeOnWeb({
        'aria-rowindex': rowNumber,
        'aria-selected': pickSelected(isSelectable, isChosen),
        role: 'row',
        tabIndex: -1,
      })}
    >
      {showCells}
    </Pressable>
  )
})

function LineCell({
  column,
  line,
  columnIndex,
  rowColor,
  isActive,
  onFocus,
}: LineCellProps) {
  const looks = useLooks(describeLooks)
  const cellRef = useCellFocus<ViewInstance>(isActive)
  const isScrolled = useIsScrolledSideways()

  return (
    <DataTableSlot
      grows={column.grows}
      isPinned={column.isPinned}
      start={column.start}
      width={column.width}
    >
      <View
        ref={cellRef}
        style={[
          looks.cell,
          column.isPinned && { backgroundColor: rowColor },
          column.isLastPinned && isScrolled && looks.lastPinnedCell,
          column.kind == 'number' && looks.numberCell,
          column.mostLines > 1 && looks.cellInNarrowTable,
        ]}
        {...describeOnWeb({
          'aria-colindex': columnIndex + 1,
          onFocus,
          role: 'gridcell',
          tabIndex: pickTabIndex(isActive),
        })}
      >
        <CellContent column={column} line={line} />
      </View>
    </DataTableSlot>
  )
}

interface CellContentProps {
  column: ShownColumn
  line: DataTableLine
}

function CellContent({ column, line }: CellContentProps): ReactNode {
  const looks = useLooks(describeLooks)

  if (column.showCell != null) {
    return column.showCell(line.place)
  }

  const label = line.cells.get(column.id)?.label ?? ''

  if (label == '') {
    return <Text style={[looks.cellLabel, looks.missingLabel]}>–</Text>
  }

  return (
    <Text numberOfLines={column.mostLines} style={looks.cellLabel}>
      {label}
    </Text>
  )
}

export function RowCheck({
  checked,
  isActive,
  label,
  onFocus,
  onPress,
}: RowCheckProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const checkRef = useCellFocus<PressableInstance>(isActive)

  function handlePress(event: GestureResponderEvent) {
    onPress(isShiftHeld(event))
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: readSpokenCheck(checked) }}
      aria-checked={readSpokenCheck(checked)}
      onFocus={onFocus}
      onPress={handlePress}
      ref={checkRef}
      style={looks.check}
      {...describeOnWeb({ tabIndex: pickTabIndex(isActive) })}
    >
      <View style={[looks.checkBox, checked != false && looks.checkBoxFilled]}>
        {checked == true && <CheckMark color={design.primaryForeground} />}
        {checked == 'indeterminate' && (
          <Icon
            color="primaryForeground"
            height={12}
            name="minus"
            strokeWidth={3}
            width={12}
          />
        )}
      </View>
    </Pressable>
  )
}

function readSpokenCheck(checked: HeaderCheck): boolean | 'mixed' {
  if (checked == 'indeterminate') {
    return 'mixed'
  }

  return checked
}

// Only a browser says whether the shift key is held. A press made with the
// space bar arrives as the browser's own event, without a nativeEvent.
function isShiftHeld(press: object): boolean {
  let browserEvent = press

  if (
    'nativeEvent' in press &&
    typeof press.nativeEvent == 'object' &&
    press.nativeEvent != null
  ) {
    browserEvent = press.nativeEvent
  }

  return 'shiftKey' in browserEvent && browserEvent.shiftKey == true
}

function pickSelected(isSelectable: boolean, isChosen: boolean) {
  if (isSelectable) {
    return isChosen
  }

  return undefined
}

function listRowActions(
  isSelectable: boolean,
  canOpen: boolean,
  selectLabel: string,
) {
  const rowActions = []

  if (canOpen) {
    rowActions.push({ name: 'activate' })
  }

  if (isSelectable) {
    rowActions.push({ name: 'select', label: selectLabel })
  }

  return rowActions
}

function readFirstLabel(
  line: DataTableLine,
  columns: readonly ShownColumn[],
): string {
  const [firstColumn] = columns

  if (firstColumn == null) {
    return ''
  }

  return line.cells.get(firstColumn.id)?.label ?? ''
}

function readWholeRow(
  line: DataTableLine,
  columns: readonly ShownColumn[],
): string {
  return columns
    .map(function readCell(column) {
      const label = line.cells.get(column.id)?.label ?? ''

      return `${column.heading}: ${label}`
    })
    .join(', ')
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      position: 'absolute',
      start: 0,
      end: 0,
      flexDirection: 'row',
      alignItems: 'stretch',
      cursor: 'auto',
    },
    // The line stands between two rows, never on the table's own edge.
    rowBelowAnother: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: design.border,
    },
    rowOpens: {
      cursor: 'pointer',
    },
    checkCell: {
      flex: 1,
    },
    check: {
      flex: 1,
      minHeight: CHECK_COLUMN_WIDTH,
      marginVertical: -4,
      alignItems: 'center',
      justifyContent: 'center',
      outlineOffset: -6,
      userSelect: 'none',
    },
    checkBox: {
      width: design.switchThumb,
      height: design.switchThumb,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: Math.min(design.radiusMedium / 2, 5),
      backgroundColor: design.background,
    },
    checkBoxFilled: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    cell: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      flexDirection: 'row',
      paddingStart: 12,
      paddingEnd: 12,
      outlineOffset: -2,
    },
    // A name uses the free room behind it before it takes a second line.
    cellInNarrowTable: {
      paddingEnd: 4,
    },
    lastPinnedCell: {
      borderEndWidth: StyleSheet.hairlineWidth,
      borderEndColor: design.border,
    },
    numberCell: {
      justifyContent: 'flex-end',
    },
    cellLabel: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      // Two lines fit in the lowest row.
      lineHeight: design.labelSize + 2,
    },
    missingLabel: {
      color: design.mutedForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
