// How a wheel picker works. How it looks is in wheel-picker.tsx.
import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  clampChoicePlace,
  pickColumnIndexes,
  pickIdsAtIndexes,
  pickIndexAt,
  pickInitialIds,
  replaceIndexAt,
  type WheelColumn,
} from './wheel-picker-choices'
import { WheelColumnLane, type WheelLaneLooks } from './wheel-picker-lane'
import { englishWords, type WheelPickerWords } from './wheel-picker-words'

export interface WheelPickerProps {
  columns: readonly WheelColumn[]
  words?: SomeWords<WheelPickerWords>
  // The chosen id of each column.
  value?: readonly string[]
  defaultValue?: readonly string[]
  open?: boolean
  defaultOpen?: boolean
  onConfirm?: (chosenIds: readonly string[]) => void
  onCancel?: () => void
  onOpenChange?: (nextOpen: boolean) => void
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

// What the file gives to each of its two buttons.
export interface WheelPickerAction {
  label: string
  onPress: () => void
}

interface WheelPickerRootProps extends WheelPickerProps {
  panelStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface WheelPickerToolbarProps {
  style: StyleProp<ViewStyle>
  startStyle: StyleProp<ViewStyle>
  endStyle: StyleProp<ViewStyle>
  titleStyle: StyleProp<TextStyle>
  // For the title on a line of its own, in less room than oneLineFrom.
  titleLineStyle: StyleProp<TextStyle>
  oneLineFrom: number
  cancelButton: (cancel: WheelPickerAction) => ReactNode
  confirmButton: (confirm: WheelPickerAction) => ReactNode
}

interface WheelPickerLanesProps {
  style: StyleProp<ViewStyle>
  choiceHeight: number
  looks: WheelLaneLooks
}

interface WheelPickerState {
  title: string
  cancel: WheelPickerAction
  confirm: WheelPickerAction
  columns: readonly WheelColumn[]
  draftIndexes: readonly number[]
  restOnChoice: (place: number, nextIndex: number) => void
  toolbarWidth: number
  measureToolbar: (event: LayoutChangeEvent) => void
}

const SharedWheelPicker = createContext<WheelPickerState | null>(null)

export function WheelPickerRoot({
  columns,
  words: passedWords,
  value,
  defaultValue,
  open,
  defaultOpen = false,
  onConfirm,
  onCancel,
  onOpenChange,
  entrance,
  style,
  panelStyle,
  children,
}: WheelPickerRootProps) {
  const words = useWords('wheelPicker', englishWords, passedWords)
  const [isOpen, changeOpen] = useOwnValue(open, defaultOpen, onOpenChange)
  const [settledIds, settleIds] = useOwnValue(
    value,
    function pickStartingIds() {
      return pickInitialIds(columns, defaultValue ?? null)
    },
    onConfirm,
  )
  const [draftIndexes, setDraftIndexes] = useState(
    function createDraftIndexes() {
      return pickColumnIndexes(columns, settledIds)
    },
  )
  // Kept here, so a picker that opens again still knows its width.
  const appWindow = useWindowDimensions()
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null)

  function measureToolbar(event: LayoutChangeEvent) {
    setMeasuredWidth(event.nativeEvent.layout.width)
  }

  function handleConfirmPress() {
    const nextIds = pickIdsAtIndexes(columns, draftIndexes)

    settleIds(nextIds)
    changeOpen(false)
  }

  function handleCancelPress() {
    setDraftIndexes(pickColumnIndexes(columns, settledIds))
    onCancel?.()
    changeOpen(false)
  }

  function restOnChoice(place: number, nextIndex: number) {
    setDraftIndexes(function replaceDraft(currentIndexes: readonly number[]) {
      return replaceIndexAt(currentIndexes, place, nextIndex)
    })
  }

  if (isOpen == false) {
    return null
  }

  const picker = {
    title: words.title,
    cancel: { label: words.cancel, onPress: handleCancelPress },
    confirm: { label: words.confirm, onPress: handleConfirmPress },
    columns,
    draftIndexes,
    restOnChoice,
    toolbarWidth: measuredWidth ?? appWindow.width,
    measureToolbar,
  }

  return (
    <Entrance preset={entrance} style={[panelStyle, style]}>
      <SharedWheelPicker value={picker}>{children}</SharedWheelPicker>
    </Entrance>
  )
}

// The title between the two buttons, or above them when there is no room.
export function WheelPickerToolbar({
  style,
  startStyle,
  endStyle,
  titleStyle,
  titleLineStyle,
  oneLineFrom,
  cancelButton,
  confirmButton,
}: WheelPickerToolbarProps) {
  const { title, cancel, confirm, toolbarWidth, measureToolbar } =
    useWheelPicker()
  const hasTitleLine = toolbarWidth < oneLineFrom

  return (
    <>
      {hasTitleLine && <Text style={titleLineStyle}>{title}</Text>}

      <View onLayout={measureToolbar} style={style}>
        <View style={startStyle}>{cancelButton(cancel)}</View>
        {hasTitleLine == false && <Text style={titleStyle}>{title}</Text>}
        <View style={endStyle}>{confirmButton(confirm)}</View>
      </View>
    </>
  )
}

// One wheel for each column.
export function WheelPickerLanes({
  style,
  choiceHeight,
  looks,
}: WheelPickerLanesProps) {
  const { columns, draftIndexes, restOnChoice } = useWheelPicker()

  function showColumn(column: WheelColumn, place: number) {
    const draftIndex = pickIndexAt(draftIndexes, place)
    const restingIndex = clampChoicePlace(draftIndex, column.choices.length)

    function handleRestChoice(nextIndex: number) {
      restOnChoice(place, nextIndex)
    }

    return (
      <WheelColumnLane
        key={column.id}
        choiceHeight={choiceHeight}
        choices={column.choices}
        looks={looks}
        onRestChoice={handleRestChoice}
        restingIndex={restingIndex}
      />
    )
  }

  return <View style={style}>{columns.map(showColumn)}</View>
}

function useWheelPicker(): WheelPickerState {
  const picker = useContext(SharedWheelPicker)

  if (picker == null) {
    throw new Error(
      'A part of a wheel picker only works inside WheelPickerRoot.',
    )
  }

  return picker
}
