import { useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { type ChipSize, useRefusalPulse } from './chip-group-chip'
import { ChipLane, ChipRows } from './chip-group-layouts'
import { type ChipGroupChip, pressOneOfSeveral } from './chip-group-rules'
import { type ChipGroupWords, englishChipGroupWords } from './chip-group-words'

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

export function ChipGroup(groupProps: ChipGroupProps) {
  const {
    type,
    label,
    showLabel = true,
    chips,
    layout = 'wrap',
    size = 'md',
    visibleCount = Number.POSITIVE_INFINITY,
    fadeColor,
    disabled = false,
    words: passedWords,
    style,
    entrance,
  } = groupProps
  const styles = useStyles(createStyles)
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

  return (
    <Entrance preset={entrance} style={[styles.group, style]}>
      <View style={styles.group}>
        {(showLabel || limit != null) && (
          <View style={styles.heading}>
            {showLabel && (
              <Text numberOfLines={1} style={styles.label}>
                {label}
              </Text>
            )}

            {limit != null && (
              <LimitLine
                chosenCount={chosenValues.length}
                isRefused={isRefused}
                limit={limit}
                words={words}
              />
            )}
          </View>
        )}

        {layout == 'scroll' && (
          <ChipLane {...layoutProps} fadeColor={fadeColor} />
        )}

        {layout == 'wrap' && (
          <ChipRows
            {...layoutProps}
            visibleCount={visibleCount}
            words={words}
          />
        )}
      </View>
    </Entrance>
  )
}

interface LimitLineProps {
  chosenCount: number
  limit: number
  isRefused: boolean
  words: ChipGroupWords
}

function LimitLine({ chosenCount, limit, isRefused, words }: LimitLineProps) {
  const styles = useStyles(createStyles)
  const countWords = words.chosenCount(chosenCount, limit)

  if (isRefused) {
    const refusal = words.limitReached(limit)

    return (
      <>
        <Text style={[styles.limit, styles.refusal]}>{refusal}</Text>
        <Announcement words={refusal} />
      </>
    )
  }

  return (
    <>
      <MovingNumber style={styles.limit} usualEffect="roll">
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    group: {
      width: '100%',
      gap: design.captionGap,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: design.dialogGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    limit: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    refusal: {
      color: design.foreground,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
