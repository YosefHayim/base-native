import { useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableInstance,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { KEEP_FINGER } from '../device/keep-finger'
import { neverScrolls } from '../device/web-touches'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import { ColumnFilter, findFilter } from './data-table-column-filter'
import { PanelLine, TablePanel } from './data-table-panel'
import { describeOnWeb, pickTabIndex, useCellFocus } from './data-table-row'
import type { SortDirection } from './data-table-rules'
import { DataTableSlot, useIsScrolledSideways } from './data-table-scroller'
import { type ShownColumn, useDataTable } from './data-table-state'

interface ColumnHeadingProps {
  column: ShownColumn
  columnIndex: number
  isActive: boolean
  onFocus: () => void
}

interface SortArrowProps {
  direction: SortDirection | null
}

interface ColumnMenuProps {
  column: ShownColumn
  isActive: boolean
}

interface ResizeEdgeProps {
  column: ShownColumn
}

interface HoverFace {
  pressed: boolean
  hovered?: boolean | undefined
}

export function ColumnHeading({
  column,
  columnIndex,
  isActive,
  onFocus,
}: ColumnHeadingProps) {
  const looks = useLooks(describeLooks)
  const { words, sort, sortBy, measureColumn } = useDataTable()
  const sortRef = useCellFocus<PressableInstance>(isActive)
  const isScrolled = useIsScrolledSideways()
  const isNumber = column.kind == 'number'
  let direction: SortDirection | null = null

  if (sort?.columnId == column.id) {
    direction = sort.direction
  }

  function handleSort() {
    if (column.isSortable) {
      sortBy(column.id)
    }
  }

  function handleLayout(event: LayoutChangeEvent) {
    measureColumn(column.id, event.nativeEvent.layout.width)
  }

  function pickSortLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.sort,
      isNumber && looks.numberSort,
      pressed && column.isSortable && looks.pressed,
    ]
  }

  const spokenDirection = pickSpokenDirection(direction, {
    ascending: words.ascending,
    descending: words.descending,
  })

  return (
    <DataTableSlot
      grows={column.grows}
      isPinned={column.isPinned}
      start={column.start}
      width={column.width}
    >
      <View
        onLayout={handleLayout}
        style={[
          looks.heading,
          isNumber && looks.numberHeading,
          column.isLastPinned && isScrolled && looks.lastPinned,
        ]}
        {...describeOnWeb({
          'aria-colindex': columnIndex + 1,
          // Read before every cell, so without the words of its buttons.
          'aria-label': column.heading,
          'aria-sort': direction ?? undefined,
          role: 'columnheader',
        })}
      >
        <Pressable
          accessibilityLabel={joinSpokenWords(column.heading, spokenDirection)}
          accessibilityRole="button"
          accessibilityState={{ disabled: column.isSortable == false }}
          onFocus={onFocus}
          onPress={handleSort}
          ref={sortRef}
          style={pickSortLook}
          {...describeOnWeb({ tabIndex: pickTabIndex(isActive) })}
        >
          <Text
            numberOfLines={1}
            style={[looks.label, direction != null && looks.sortedLabel]}
          >
            {column.heading}
          </Text>
          <SortArrow direction={direction} />
        </Pressable>

        <ColumnMenu column={column} isActive={isActive} />

        {Platform.OS == 'web' && <ResizeEdge column={column} />}
      </View>
    </DataTableSlot>
  )
}

function SortArrow({ direction }: SortArrowProps) {
  switch (direction) {
    case null:
      return null

    case 'ascending':
      return <Icon color="foreground" height={14} name="arrow-up" width={14} />

    case 'descending':
      return (
        <Icon color="foreground" height={14} name="arrow-down" width={14} />
      )
  }
}

function ColumnMenu({ column, isActive }: ColumnMenuProps) {
  const looks = useLooks(describeLooks)
  const table = useDataTable()
  const { words } = table
  const buttonRef = useRef<PressableInstance | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const isFiltered = findFilter(table.filters, column.id) != null

  function openMenu() {
    setIsOpen(true)
  }

  function closeMenu() {
    setIsOpen(false)
  }

  function makeNarrower() {
    const width = table.readColumnWidth(column)

    table.resizeColumn(column.id, width - WIDTH_STEP)
  }

  function makeWider() {
    const width = table.readColumnWidth(column)

    table.resizeColumn(column.id, width + WIDTH_STEP)
  }

  function hideColumn() {
    setIsOpen(false)
    table.showColumn(column.id, false)
  }

  function pickMenuLook({ pressed, hovered = false }: HoverFace) {
    return [looks.menu, (pressed || hovered || isOpen) && looks.menuInUse]
  }

  return (
    <>
      <Pressable
        accessibilityLabel={words.columnOptions(column.heading)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        hitSlop={MENU_HIT_SLOP}
        onKeyDown={keepPressKeys}
        onPress={openMenu}
        ref={buttonRef}
        style={pickMenuLook}
        {...describeOnWeb({ tabIndex: pickTabIndex(isActive) })}
      >
        {isFiltered && (
          <Icon color="foreground" height={14} name="filter" width={14} />
        )}
        {isFiltered == false && (
          <Icon
            color="mutedForeground"
            height={14}
            name="chevron-down"
            width={14}
          />
        )}
      </Pressable>

      <TablePanel
        anchorRef={buttonRef}
        isOpen={isOpen}
        onClose={closeMenu}
        title={column.heading}
      >
        {column.isFilterable && (
          <View style={looks.filterPart}>
            <ColumnFilter column={column} />
          </View>
        )}

        <PanelLine icon="minus" label={words.narrower} onPress={makeNarrower} />
        <PanelLine icon="plus" label={words.wider} onPress={makeWider} />
        <PanelLine
          disabled={table.shownColumns.length < 2}
          icon="eye-off"
          label={words.hideColumn}
          onPress={hideColumn}
        />
      </TablePanel>
    </>
  )
}

function ResizeEdge({ column }: ResizeEdgeProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const table = useDataTable()
  const isRightToLeft = useRightToLeft()
  const [isHeld, setIsHeld] = useState(false)
  const grabbed = useRef({ pageX: 0, width: column.width })
  let towardsEnd = 1

  if (isRightToLeft) {
    towardsEnd = -1
  }

  function startResize(event: GestureResponderEvent) {
    grabbed.current = {
      pageX: event.nativeEvent.pageX,
      width: table.readColumnWidth(column),
    }
    setIsHeld(true)

    return KEEP_FINGER
  }

  function resize(event: GestureResponderEvent) {
    const distance = event.nativeEvent.pageX - grabbed.current.pageX

    table.resizeColumn(column.id, grabbed.current.width + distance * towardsEnd)
  }

  function endResize() {
    setIsHeld(false)
  }

  let edgeColor = design.border

  if (isHeld) {
    edgeColor = design.primary
  }

  return (
    <View
      aria-hidden
      onResponderGrant={startResize}
      onResponderMove={resize}
      onResponderRelease={endResize}
      onResponderTerminate={endResize}
      onResponderTerminationRequest={neverGives}
      onStartShouldSetResponder={alwaysTakes}
      style={[looks.edge, RESIZE_CURSOR]}
    >
      <View style={[looks.edgeLine, { backgroundColor: edgeColor }]} />
    </View>
  )
}

function alwaysTakes() {
  return true
}

function neverGives() {
  return false
}

// The table would read Enter and the space bar as its own keys.
function keepPressKeys(event: KeyDownEvent) {
  const { key } = event.nativeEvent

  if (key == 'Enter' || key == ' ') {
    event.stopPropagation()
  }
}

interface DirectionWords {
  ascending: string
  descending: string
}

function pickSpokenDirection(
  direction: SortDirection | null,
  directionWords: DirectionWords,
): string {
  if (direction == null) {
    return ''
  }

  return directionWords[direction]
}

function joinSpokenWords(heading: string, spokenDirection: string): string {
  if (spokenDirection == '') {
    return heading
  }

  return `${heading}, ${spokenDirection}`
}

const WIDTH_STEP = 24
const MENU_HIT_SLOP = { top: 8, bottom: 8, left: 4, right: 12 }

// React Native's types leave this cursor out.
const RESIZE_CURSOR: object = { cursor: 'col-resize' }

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    heading: {
      flex: 1,
      minWidth: 0,
      alignItems: 'stretch',
      flexDirection: 'row',
      paddingStart: 12,
      paddingEnd: 8,
      backgroundColor: design.sidebar,
    },
    // The heading ends exactly where its numbers end.
    numberHeading: {
      flexDirection: 'row-reverse',
      paddingStart: 8,
      paddingEnd: 12,
    },
    lastPinned: {
      borderEndWidth: StyleSheet.hairlineWidth,
      borderEndColor: design.border,
    },
    sort: {
      flexShrink: 1,
      minWidth: 0,
      alignItems: 'center',
      flexDirection: 'row',
      gap: 4,
      outlineOffset: -4,
      userSelect: 'none',
    },
    numberSort: {
      flexDirection: 'row-reverse',
    },
    pressed: {
      opacity: design.disabledOpacity,
    },
    label: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    sortedLabel: {
      color: design.foreground,
    },
    menu: {
      width: 28,
      height: 28,
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Math.min(design.radiusMedium, 6),
      opacity: 0.7,
    },
    menuInUse: {
      backgroundColor: design.secondary,
      opacity: 1,
    },
    filterPart: {
      marginBottom: 6,
      paddingBottom: 6,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: design.border,
    },
    edge: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 0,
      width: 9,
      alignItems: 'flex-end',
      justifyContent: 'center',
      ...neverScrolls,
    },
    edgeLine: {
      width: 1,
      height: 16,
    },
  })

  return looks
}

prepareLooks(describeLooks)
