import { useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks, useVibration } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber } from '../motion/moving-number'
import { MeterBar, type MeterSize } from './stacked-meter-bar'
import { MeterLegend } from './stacked-meter-legend'
import {
  keepPositive,
  readMeterRoom,
  type StackedMeterPart,
} from './stacked-meter-rules'
import {
  englishStackedMeterWords,
  type StackedMeterWords,
} from './stacked-meter-words'

export type { StackedMeterPart }

interface StackedMeterProps {
  // The name of the whole, such as "Storage".
  label: string
  parts: readonly StackedMeterPart[]
  // How much there is, used and free together.
  total: number
  formatAmount?: (amount: number) => string
  // The id of the chosen part. Null is none.
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (partId: string | null) => void
  // Every part on a line of its own, only their names, or nothing.
  legend?: 'list' | 'names' | 'none'
  size?: MeterSize
  words?: Partial<StackedMeterWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function StackedMeter({
  label,
  parts,
  total,
  formatAmount,
  value,
  defaultValue = null,
  onValueChange,
  legend = 'list',
  size = 'md',
  words,
  style,
  entrance,
}: StackedMeterProps) {
  const looks = useLooks(describeLooks)
  const shownWords = useWords('stackedMeter', englishStackedMeterWords, words)
  const vibrate = useVibration()
  const locale = useLocale()
  const [storedValue, setStoredValue] = useState(defaultValue)

  let chosenId = storedValue

  if (value !== undefined) {
    chosenId = value
  }

  function writeAmount(amount: number): string {
    if (formatAmount != null) {
      return formatAmount(amount)
    }

    return amount.toLocaleString(locale)
  }

  const room = readMeterRoom(parts, total)
  const chosenPart = parts.find(function isChosen(part) {
    return part.id == chosenId
  })
  const isTooFull = room.over > 0
  const usedWords = shownWords.usedOf(
    writeAmount(room.used),
    writeAmount(total),
  )

  let topWords = label
  let bigWords = shownWords.free(writeAmount(room.free))
  let sideWords = usedWords

  if (isTooFull) {
    bigWords = shownWords.over(writeAmount(room.over))
  }

  const barWords = `${label}, ${bigWords}, ${usedWords}`

  if (chosenPart != null) {
    const amount = keepPositive(chosenPart.amount)
    const freeWithoutIt = Math.max(total - room.used + amount, 0)

    topWords = chosenPart.label
    bigWords = writeAmount(amount)
    sideWords = shownWords.freeWithout(writeAmount(freeWithoutIt))
  }

  // A second press on the same part lets it go.
  function choosePart(partId: string | null) {
    let nextId = partId

    if (partId == chosenPart?.id) {
      nextId = null
    }

    vibrate('tick')
    setStoredValue(nextId)
    onValueChange?.(nextId)
  }

  return (
    <Entrance preset={entrance} style={[looks.meter, style]}>
      <View accessibilityLabel={label} role="group" style={looks.meter}>
        <View>
          <Text numberOfLines={1} style={looks.top}>
            {topWords}
          </Text>

          <MovingNumber
            style={[
              looks.big,
              isTooFull && chosenPart == null && looks.tooFull,
            ]}
            usualEffect="roll"
          >
            {bigWords}
          </MovingNumber>
          <Text numberOfLines={1} style={looks.side}>
            {sideWords}
          </Text>
        </View>

        <MeterBar
          chosenId={chosenPart?.id ?? null}
          label={barWords}
          parts={parts}
          room={room}
          size={size}
          total={total}
          onChoose={choosePart}
        />

        {legend != 'none' && (
          <MeterLegend
            chosenId={chosenPart?.id ?? null}
            formatAmount={writeAmount}
            free={room.free}
            freeLabel={shownWords.freeLabel}
            layout={legend}
            parts={parts}
            total={room.barTotal}
            onChoose={choosePart}
          />
        )}

        {chosenPart != null && <Announcement words={sideWords} />}
      </View>
    </Entrance>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    meter: {
      width: '100%',
      gap: design.captionGap,
    },
    top: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    big: {
      color: design.foreground,
      fontSize: 26,
      fontWeight: '600',
      letterSpacing: -0.4,
      lineHeight: 34,
      fontVariant: ['tabular-nums'],
    },
    tooFull: {
      color: design.destructiveInk,
    },
    side: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)
