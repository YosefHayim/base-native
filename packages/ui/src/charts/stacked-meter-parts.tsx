import type { ReactNode } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'
import { useLocale } from '../design/locale'
import { useVibration } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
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

export interface StackedMeterProps {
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

export function useStackedMeter(settings: StackedMeterProps) {
  const {
    label,
    parts,
    total,
    formatAmount,
    value,
    defaultValue = null,
    onValueChange,
    legend = 'list',
    size = 'md',
  } = settings
  const words = useWords(
    'stackedMeter',
    englishStackedMeterWords,
    settings.words,
  )
  const vibrate = useVibration()
  const locale = useLocale()
  const [chosenId, changeChosenId] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )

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
  const usedWords = words.usedOf(writeAmount(room.used), writeAmount(total))

  let topWords = label
  let bigWords = words.free(writeAmount(room.free))
  let sideWords = usedWords

  if (isTooFull) {
    bigWords = words.over(writeAmount(room.over))
  }

  const barWords = `${label}, ${bigWords}, ${usedWords}`

  if (chosenPart != null) {
    const amount = keepPositive(chosenPart.amount)
    const freeWithoutIt = Math.max(total - room.used + amount, 0)

    topWords = chosenPart.label
    bigWords = writeAmount(amount)
    sideWords = words.freeWithout(writeAmount(freeWithoutIt))
  }

  // A second press on the same part lets it go.
  function choosePart(partId: string | null) {
    let nextId = partId

    if (partId == chosenPart?.id) {
      nextId = null
    }

    vibrate('tick')
    changeChosenId(nextId)
  }

  return {
    label,
    parts,
    total,
    size,
    legend,
    room,
    freeLabel: words.freeLabel,
    chosenPart,
    chosenId: chosenPart?.id ?? null,
    // The big number says that there is too much, not the size of one part.
    showsTooMuch: isTooFull && chosenPart == null,
    topWords,
    bigWords,
    sideWords,
    barWords,
    writeAmount,
    choosePart,
  }
}

export type StackedMeterState = ReturnType<typeof useStackedMeter>

export function StackedMeterGroup({
  meter,
  style,
  children,
}: {
  meter: StackedMeterState
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View accessibilityLabel={meter.label} role="group" style={style}>
      {children}

      {meter.chosenPart != null && <Announcement words={meter.sideWords} />}
    </View>
  )
}

export function StackedMeterBar({ meter }: { meter: StackedMeterState }) {
  return (
    <MeterBar
      chosenId={meter.chosenId}
      label={meter.barWords}
      parts={meter.parts}
      room={meter.room}
      size={meter.size}
      total={meter.total}
      onChoose={meter.choosePart}
    />
  )
}

export function StackedMeterLegend({ meter }: { meter: StackedMeterState }) {
  if (meter.legend == 'none') {
    return null
  }

  return (
    <MeterLegend
      chosenId={meter.chosenId}
      formatAmount={meter.writeAmount}
      free={meter.room.free}
      freeLabel={meter.freeLabel}
      layout={meter.legend}
      parts={meter.parts}
      total={meter.room.barTotal}
      onChoose={meter.choosePart}
    />
  )
}
