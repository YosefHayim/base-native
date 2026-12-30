import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { nameWithChoice } from '../design/spoken-name'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { useOwnValue } from '../hooks/use-own-value'
import { Text } from '../words-and-labels/text'
import { Calendar } from './calendar'
import type { CalendarSpan } from './calendar-days'
import { MonthCard, readMonthCardWidth } from './date-picker-card'
import { BINDING_HEIGHT, DayLeaf } from './date-picker-leaf'
import {
  type DateLimits,
  isSameSpan,
  isSpanAllowed,
  readLastDays,
  writeLongDay,
} from './date-picker-rules'
import type { AllDatePickerWords } from './date-picker-words'

interface SpanPickerProps {
  words: AllDatePickerWords
  limits: DateLimits
  hasPresets: boolean
  // Undefined when the picker keeps the span itself.
  passedSpan: CalendarSpan | null | undefined
  // Null until a day is chosen, so a page that is built ahead shows no month.
  startingSpan: CalendarSpan | null
  onSpanChange: ((span: CalendarSpan) => void) | undefined
}

interface ChosenPreset {
  label: string
  span: CalendarSpan
}

// Two leaves on one line: the first day, the last day, and the time between.
export function SpanPicker({
  words,
  limits,
  hasPresets,
  passedSpan,
  startingSpan,
  onSpanChange,
}: SpanPickerProps) {
  const looks = useLooks(describeLooks)
  const [span, changeSpan] = useOwnValue(passedSpan, startingSpan, onSpanChange)
  const [followedSpan, setFollowedSpan] = useState(span)
  const [turnedMonth, setTurnedMonth] = useState<Date | null>(null)
  const [chosenPreset, setChosenPreset] = useState<ChosenPreset | null>(null)

  const firstDay = span?.from ?? null
  const lastDay = span?.to ?? null
  const isWhole = firstDay != null && lastDay != null

  // The app passed other days than the last chosen ones, so the calendar turns
  // to them.
  if (isSameSpan(span, followedSpan) == false) {
    setFollowedSpan(span)

    if (firstDay != null) {
      setTurnedMonth(firstDay)
    }
  }

  let shownPreset: string | null = null

  if (chosenPreset != null && isSameSpan(chosenPreset.span, span)) {
    shownPreset = chosenPreset.label
  }

  function takeSpan(nextSpan: CalendarSpan) {
    setChosenPreset(null)
    setFollowedSpan(nextSpan)
    changeSpan(nextSpan)
  }

  function takePreset(label: string, dayCount: number) {
    const lastDays = readLastDays(dayCount, new Date())

    setChosenPreset({ label, span: lastDays })
    setFollowedSpan(lastDays)
    changeSpan(lastDays)
  }

  return (
    <View style={looks.column}>
      <View style={looks.span}>
        <View style={looks.end}>
          <View style={looks.leafWithLine}>
            <DayLeaf day={firstDay} />
            <View style={[looks.line, isWhole && looks.wholeLine]} />
          </View>

          <SpanDay
            caption={words.startCaption}
            day={firstDay}
            emptyDay={words.emptyDay}
          />
        </View>

        <View style={looks.end}>
          <View style={looks.leafWithLine}>
            <DayLeaf day={lastDay} />
          </View>

          <SpanDay
            caption={words.endCaption}
            day={lastDay}
            emptyDay={words.emptyDay}
          />
        </View>
      </View>

      {hasPresets && (
        <Presets
          chosenPreset={shownPreset}
          limits={limits}
          words={words}
          onPresetPress={takePreset}
        />
      )}

      <MonthCard>
        <Calendar
          {...limits}
          {...(turnedMonth != null && { month: turnedMonth })}
          entrance="none"
          words={words.calendar}
          mode="range"
          value={span}
          onMonthChange={setTurnedMonth}
          onValueChange={takeSpan}
        />
      </MonthCard>
    </View>
  )
}

interface SpanDayProps {
  caption: string
  day: Date | null
  emptyDay: string
}

function SpanDay({ caption, day, emptyDay }: SpanDayProps) {
  const looks = useLooks(describeLooks)
  const locale = useLocale()

  return (
    <View>
      <Text style={looks.caption}>{caption}</Text>

      {day == null && (
        <Text style={[looks.day, looks.emptyDay]}>{emptyDay}</Text>
      )}

      {day != null && (
        <Text style={looks.day}>{writeLongDay(day, locale)}</Text>
      )}
    </View>
  )
}

interface PresetsProps {
  chosenPreset: string | null
  limits: DateLimits
  words: AllDatePickerWords
  onPresetPress: (label: string, dayCount: number) => void
}

function Presets({ chosenPreset, limits, words, onPresetPress }: PresetsProps) {
  const looks = useLooks(describeLooks)
  const isInBuiltPage = useIsInBuiltPage()
  const hasLimits = limits.minDate != null || limits.maxDate != null
  const presetName = chosenPreset ?? words.noPreset

  const presets = [
    { label: words.today, dayCount: 1 },
    { label: words.lastSevenDays, dayCount: 7 },
    { label: words.lastThirtyDays, dayCount: 30 },
  ]

  function isPresetAllowed(dayCount: number) {
    if (hasLimits == false) {
      return true
    }

    // A page that is built ahead of time doesn't know what day it is read on.
    if (isInBuiltPage) {
      return false
    }

    return isSpanAllowed(readLastDays(dayCount, new Date()), limits)
  }

  return (
    <View style={looks.presets}>
      {presets.map(function showPreset({ label, dayCount }) {
        const isChosen = label == chosenPreset
        const isDisabled = isPresetAllowed(dayCount) == false

        return (
          <Pressable
            key={label}
            accessibilityRole="button"
            aria-selected={isChosen}
            aria-disabled={isDisabled}
            disabled={isDisabled}
            style={function pickPresetLook({ pressed }) {
              return [
                looks.preset,
                pressed && looks.pressedPreset,
                isDisabled && looks.disabledPreset,
              ]
            }}
            onPress={function choosePreset() {
              onPresetPress(label, dayCount)
            }}
          >
            {isChosen && <View style={looks.presetBinding} />}

            <Text
              style={[looks.presetLabel, isChosen && looks.chosenPresetLabel]}
            >
              {label}
            </Text>
          </Pressable>
        )
      })}

      <Text
        accessibilityLabel={nameWithChoice(words.presetCaption, presetName)}
        aria-live="polite"
        style={looks.heardOnly}
      >
        {presetName}
      </Text>
    </View>
  )
}

const LINE_WIDTH = 2
const LEAST_LINE = 16

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    column: {
      gap: design.dialogGap,
      width: '100%',
      maxWidth: readMonthCardWidth(design),
    },
    span: {
      flexDirection: 'row',
    },
    end: {
      flex: 1,
      gap: design.captionGap,
      minWidth: 0,
    },
    leafWithLine: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    line: {
      flex: 1,
      minWidth: LEAST_LINE,
      height: LINE_WIDTH,
      backgroundColor: design.border,
    },
    wholeLine: {
      backgroundColor: design.foreground,
    },
    caption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    day: {
      paddingEnd: design.actionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    emptyDay: {
      color: design.mutedForeground,
    },
    presets: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.captionGap,
    },
    preset: {
      justifyContent: 'center',
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.fieldPaddingHorizontal,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    pressedPreset: {
      opacity: 0.6,
    },
    disabledPreset: {
      opacity: design.disabledOpacity,
    },
    // A chosen preset carries the same strip as a leaf that is written on.
    presetBinding: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      height: BINDING_HEIGHT,
      backgroundColor: design.foreground,
    },
    presetLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
    },
    chosenPresetLabel: {
      color: design.foreground,
    },
    heardOnly: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      opacity: 0,
    },
  })

  return looks
}

prepareLooks(describeLooks)
