// How a chip group works. How it looks is in chip-group.tsx.
import { useState } from 'react'
import type { StyleProp, TextStyle, ViewStyle } from 'react-native'

import { useVibration } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { type ChipSize, useRefusalPulse } from './chip'
import { type ChipGroupChip, pressOneOfSeveral } from './rules'
import { type ChipGroupWords, englishChipGroupWords } from './words'

export type { ChipGroupChip }

interface ChipGroupSharedProps {
  label: string
  // Without it the label is only heard, with a screen reader.
  showLabel?: boolean
  chips: readonly ChipGroupChip[]
  // A row that scrolls stays one line high.
  layout?: 'wrap' | 'scroll'
  size?: ChipSize
  // The rest waits behind "3 more". Only for chips that wrap.
  visibleCount?: number
  // The color behind a row that scrolls. Only phones need it.
  fadeColor?: string
  disabled?: boolean
  words?: SomeWords<ChipGroupWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ChipGroupSingleProps extends ChipGroupSharedProps {
  type: 'single'
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  limit?: never
}

interface ChipGroupMultipleProps extends ChipGroupSharedProps {
  type: 'multiple'
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (values: string[]) => void
  // How many can be chosen at most.
  limit?: number
}

export type ChipGroupProps = ChipGroupSingleProps | ChipGroupMultipleProps

interface ChipLimitProps {
  group: ReturnType<typeof useChipGroup>
  style: StyleProp<TextStyle>
  refusalStyle: StyleProp<TextStyle>
}

// The chosen chips, the limit and what a press does.
export function useChipGroup(groupProps: ChipGroupProps) {
  const {
    type,
    label,
    chips,
    size = 'md',
    disabled = false,
    words: passedWords,
  } = groupProps
  const words = useWords('chipGroup', englishChipGroupWords, passedWords)
  const vibrate = useVibration()
  const { pulse, playPulse } = useRefusalPulse()
  const [currentValues, setCurrentValues] = useOwnValue(
    groupProps.value,
    function readStart() {
      return listValues(groupProps.defaultValue)
    },
  )
  const [isRefused, setIsRefused] = useState(false)

  const chosenValues = listValues(currentValues)
  const limit = readLimit(groupProps)

  function chooseOne(value: string) {
    if (groupProps.type != 'single' || chosenValues.includes(value)) {
      return
    }

    vibrate('tick')
    setCurrentValues([value])
    groupProps.onValueChange?.(value)
  }

  function pressChip(pressedValue: string) {
    if (groupProps.type == 'single') {
      chooseOne(pressedValue)
      return
    }

    const nextValues = pressOneOfSeveral({ chosenValues, pressedValue, limit })

    // The chosen ones answer, because one of them has to go.
    if (nextValues == null) {
      vibrate('warning')
      setIsRefused(true)
      playPulse()
      return
    }

    vibrate('tick')
    setIsRefused(false)
    setCurrentValues(nextValues)
    groupProps.onValueChange?.(nextValues)
  }

  const layoutProps = {
    type,
    label,
    chips,
    chosenValues,
    isFull: limit != null && chosenValues.length >= limit,
    isGroupDisabled: disabled,
    size,
    pulse,
    onPress: pressChip,
  }

  return { words, limit, isRefused, layoutProps }
}

// "2 of 3", or why one more can't be chosen. Nothing without a limit.
export function ChipLimit({ group, style, refusalStyle }: ChipLimitProps) {
  const { limit, isRefused, words, layoutProps } = group

  if (limit == null) {
    return null
  }

  if (isRefused) {
    const refusal = words.limitReached(limit)

    return (
      <>
        <Text style={[style, refusalStyle]}>{refusal}</Text>
        <Announcement words={refusal} />
      </>
    )
  }

  const countWords = words.chosenCount(layoutProps.chosenValues.length, limit)

  return (
    <>
      <MovingNumber style={style} usualEffect="roll">
        {countWords}
      </MovingNumber>
      <Announcement words={countWords} />
    </>
  )
}

function listValues(
  value: string | readonly string[] | undefined,
): readonly string[] {
  if (value == null) {
    return []
  }

  if (typeof value == 'string') {
    return [value]
  }

  return value
}

function readLimit(groupProps: ChipGroupProps): number | null {
  if (groupProps.type == 'single') {
    return null
  }

  return groupProps.limit ?? null
}
