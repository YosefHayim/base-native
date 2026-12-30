import { type ReactNode, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { useVibration } from '../design/touchmade'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import type { CategoryTreeRowSettings } from './category-tree-row'
import {
  type Category,
  type CategoryRow,
  countPicked,
  listLeafIds,
  listRows,
  pressCategory,
  readPickedPart,
  readTreeMove,
} from './category-tree-rules'
import {
  type CategoryTreeWords,
  englishCategoryTreeWords,
} from './category-tree-words'

export interface CategoryTreeProps {
  // What a screen reader calls the tree. Nothing is shown.
  label: string
  categories: readonly Category[]
  // The picked categories that have no others in them.
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (pickedIds: readonly string[]) => void
  // The categories that show what is in them.
  open?: readonly string[]
  defaultOpen?: readonly string[]
  onOpenChange?: (openIds: readonly string[]) => void
  words?: SomeWords<CategoryTreeWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CategoryTreeFrameProps extends CategoryTreeProps {
  Row: (settings: CategoryTreeRowSettings) => ReactNode
  emptyStyle: StyleProp<TextStyle>
}

export function CategoryTreeFrame({
  label,
  categories,
  value,
  defaultValue = [],
  onValueChange,
  open,
  defaultOpen = [],
  onOpenChange,
  words: passedWords,
  style,
  entrance,
  Row,
  emptyStyle,
}: CategoryTreeFrameProps) {
  const [pickedIds, changePickedIds] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [openIds, changeOpenIds] = useOwnValue(open, defaultOpen, onOpenChange)
  const [lastFocusedId, setLastFocusedId] = useState<string | null>(null)

  const rowViews = useRef(new Map<string, ViewInstance>())
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const words = useWords('categoryTree', englishCategoryTreeWords, passedWords)

  const rows = listRows(categories, openIds)
  const lastFocusedRow = rows.find(function hadFocus({ category }) {
    return category.id == lastFocusedId
  })
  const tabStop = lastFocusedRow ?? rows[0]

  function changeOpen(id: string, isOpen: boolean) {
    const otherOpenIds = openIds.filter(function isOther(openId) {
      return openId != id
    })
    let nextOpenIds = otherOpenIds

    if (isOpen) {
      nextOpenIds = [...otherOpenIds, id]
    }

    changeOpenIds(nextOpenIds)
  }

  function pickRow({ category, isDisabled }: CategoryRow) {
    if (isDisabled) {
      return
    }

    const nextPickedIds = pressCategory(category, pickedIds)

    vibrate('tick')
    changePickedIds(nextPickedIds)
  }

  function followKey(event: KeyDownEvent, currentRow: number) {
    const { key } = event.nativeEvent
    const row = rows[currentRow]

    if (hasShortcutKey(event)) {
      return
    }

    // The browser already presses the row for Enter, and not for the space bar.
    if (key == ' ' && row != null) {
      event.preventDefault()
      pickRow(row)
      return
    }

    const move = readTreeMove({ key, rows, currentRow, isRightToLeft })

    if (move == null) {
      return
    }

    event.preventDefault()

    switch (move.kind) {
      case 'focus':
        rowViews.current.get(move.id)?.focus()
        return

      case 'open':
        changeOpen(move.id, true)
        return

      case 'close':
        changeOpen(move.id, false)
    }
  }

  function showRow([rowPlace, row]: [number, CategoryRow]) {
    const { category, hasChildren } = row
    const { id } = category
    const pickedPart = readPickedPart(category, pickedIds)
    let countWords = ''

    if (hasChildren && pickedPart == 'some') {
      const leafCount = listLeafIds(category).length

      countWords = words.pickedOf(countPicked(category, pickedIds), leafCount)
    }

    function handleOpenChange(isOpen: boolean) {
      setLastFocusedId(id)
      changeOpen(id, isOpen)
    }

    function handlePick() {
      pickRow(row)
    }

    function handleKeyDown(event: KeyDownEvent) {
      followKey(event, rowPlace)
    }

    function handleFocus() {
      setLastFocusedId(id)
    }

    function keepRowView(rowView: ViewInstance | null) {
      if (rowView == null) {
        rowViews.current.delete(id)
        return
      }

      rowViews.current.set(id, rowView)
    }

    return (
      <Row
        key={id}
        ref={keepRowView}
        countWords={countWords}
        isTabStop={row == tabStop}
        pickedPart={pickedPart}
        row={row}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        onOpenChange={handleOpenChange}
        onPick={handlePick}
      />
    )
  }

  if (rows.length == 0) {
    return (
      <Entrance preset={entrance} style={style}>
        <Text style={emptyStyle}>{words.empty}</Text>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View aria-label={label} role="tree" {...SEVERAL_CAN_BE_PICKED}>
        {[...rows.entries()].map(showRow)}
      </View>
    </Entrance>
  )
}

// React Native's own types don't know this word of a browser.
const SEVERAL_CAN_BE_PICKED: object = { 'aria-multiselectable': true }

// Command and an arrow belong to the browser.
function hasShortcutKey({ nativeEvent }: KeyDownEvent): boolean {
  const { altKey, ctrlKey, metaKey } = nativeEvent

  return altKey || ctrlKey || metaKey
}
