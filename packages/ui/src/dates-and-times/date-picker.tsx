// Follows the open source component of Untitled UI under the MIT License.
// Copyright (c) 2025 Untitled UI. Keep this note and the full license with it:
// https://github.com/touchmade/touchmade/blob/main/packages/ui/licenses/untitled-ui.txt

import { type ReactElement, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { nameWithChoice } from '../design/spoken-name'
import { Text } from '../design/text'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { useWords } from '../hooks/use-words'
import { ChevronDownMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Calendar, type CalendarWords } from './calendar'
import { isPeriodAllowed } from './calendar-periods'
import { FloatingCalendar } from './date-picker-floating-calendar'
import { MomentFields } from './date-picker-moment'
import type { Clock, TimePickerWords } from './time-picker-words'

interface DateSpan {
  from: Date | null
  to: Date | null
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    datePicker: DatePickerWords
  }
}

export interface DatePickerWords extends Pick<SharedWords, 'today'> {
  openCalendar: string
  placeholder: string
  timeLabel: string
  startCaption: string
  endCaption: string
  emptyDay: string
  lastSevenDays: string
  lastThirtyDays: string
  presetCaption: string
  noPreset: string
}

// The words of the calendar and the time inside it, for this picker alone.
interface InnerWords {
  time?: SomeWords<TimePickerWords>
  calendar?: SomeWords<CalendarWords>
}

type AllWords = DatePickerWords & InnerWords

const englishWords = {
  openCalendar: 'Open calendar',
  placeholder: 'Pick a day',
  timeLabel: 'Time',
  startCaption: 'Start',
  endCaption: 'End',
  emptyDay: 'No day yet',
  lastSevenDays: 'Last 7 days',
  lastThirtyDays: 'Last 30 days',
  noPreset: 'None',
  // Only heard, with a screen reader.
  presetCaption: 'Chosen preset',
}

interface DateLimits {
  minDate?: Date
  maxDate?: Date
}

export type DatePickerMode = 'date' | 'time' | 'date-time'

type DatePickerLayout =
  'single' | 'rangePresets' | 'calendar' | 'calendarCard' | 'range'

interface DatePreset {
  dayCount: number
  label: string
}

interface SpanEdgeQuery {
  emptyDay: string
  endCaption: string
  locale: string | undefined
  span: DateSpan | null
  startCaption: string
}

interface SpanEdgeView {
  caption: string
  dayLabel: string
}

interface DateFieldColumnProps {
  isCalendarOpen: boolean
  words: AllWords
  limits: DateLimits
  onDaySelect: (day: Date) => void
  onFieldPress: () => void
  pickedDay: Date | null
}

interface PresetButtonProps {
  chosenPreset: string | null
  dayCount: number
  isDisabled: boolean
  label: string
  onPresetPress: (presetLabel: string, dayCount: number) => void
}

interface PresetListProps {
  chosenPreset: string | null
  words: AllWords
  limits: DateLimits
  onPresetPress: (presetLabel: string, dayCount: number) => void
}

interface PresetSectionProps extends PresetListProps {
  showsPresets: boolean
}

interface RangeColumnProps {
  chosenPreset: string | null
  words: AllWords
  limits: DateLimits
  onPresetPress: (presetLabel: string, dayCount: number) => void
  onSpanSelect: (span: DateSpan) => void
  pickedSpan: DateSpan | null
  showsPresets: boolean
}

interface MonthFrameProps {
  isCard: boolean
  words: AllWords
  limits: DateLimits
  onDaySelect: (day: Date) => void
  pickedDay: Date | null
}

interface DatePickerProps extends DateLimits {
  words?: SomeWords<DatePickerWords> & InnerWords
  mode?: DatePickerMode
  layout?: DatePickerLayout
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (moment: Date | null) => void
  onRangeChange?: (range: DateSpan) => void
  minuteStep?: number
  clock?: Clock
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function DateFieldColumn({
  isCalendarOpen,
  words,
  limits,
  onDaySelect,
  onFieldPress,
  pickedDay,
}: DateFieldColumnProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const field = useRef<ViewInstance>(null)
  const locale = useLocale()
  const isDayMissing = pickedDay == null
  const fieldText = readDayOrEmpty(pickedDay, words.placeholder, locale)
  const fieldInk = pickFieldInk(isDayMissing, looks)

  return (
    <View style={looks.column}>
      <View ref={field} collapsable={false} style={looks.fieldRow}>
        <Pressable
          accessibilityLabel={nameWithChoice(words.openCalendar, fieldText)}
          accessibilityRole="button"
          accessibilityState={{ expanded: isCalendarOpen }}
          onPress={onFieldPress}
          style={looks.field}
        >
          <Text numberOfLines={1} style={[looks.fieldWords, fieldInk]}>
            {fieldText}
          </Text>
          <ChevronDownMark color={design.mutedForeground} />
        </Pressable>
      </View>

      <FloatingCalendar
        anchorRef={field}
        isOpen={isCalendarOpen}
        onClose={onFieldPress}
      >
        <Calendar
          {...limits}
          words={words.calendar ?? {}}
          mode="single"
          onValueChange={onDaySelect}
          value={pickedDay}
        />
      </FloatingCalendar>
    </View>
  )
}

function PresetButton({
  chosenPreset,
  dayCount,
  isDisabled,
  label,
  onPresetPress,
}: PresetButtonProps) {
  const looks = useLooks(describeLooks)
  const isChosen = chosenPreset == label

  function handlePresetPress() {
    onPresetPress(label, dayCount)
  }

  const plate = pickPresetPlate(isChosen, looks)
  const ink = pickPresetInk(isChosen, looks)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, selected: isChosen }}
      disabled={isDisabled}
      onPress={handlePresetPress}
      style={[looks.preset, plate, isDisabled && looks.disabledPreset]}
    >
      <Text style={[looks.presetLabel, ink]}>{label}</Text>
    </Pressable>
  )
}

function PresetList({
  chosenPreset,
  words,
  limits,
  onPresetPress,
}: PresetListProps) {
  const looks = useLooks(describeLooks)
  const isInBuiltPage = useIsInBuiltPage()
  const todayDayCount = 1
  const lastSevenDayCount = 7
  const lastThirtyDayCount = 30
  const presets: readonly DatePreset[] = [
    { dayCount: todayDayCount, label: words.today },
    { dayCount: lastSevenDayCount, label: words.lastSevenDays },
    { dayCount: lastThirtyDayCount, label: words.lastThirtyDays },
  ]

  function showPreset(preset: DatePreset) {
    const span = readPresetSpan(preset.dayCount)
    const isAllowed =
      isPeriodAllowed('days', span.from, limits) &&
      isPeriodAllowed('days', span.to, limits)

    return (
      <PresetButton
        chosenPreset={chosenPreset}
        dayCount={preset.dayCount}
        isDisabled={isAllowed == false && isInBuiltPage == false}
        key={preset.label}
        label={preset.label}
        onPresetPress={onPresetPress}
      />
    )
  }

  return <View style={looks.presetRow}>{presets.map(showPreset)}</View>
}

function PresetSection({
  chosenPreset,
  words,
  limits,
  onPresetPress,
  showsPresets,
}: PresetSectionProps) {
  const looks = useLooks(describeLooks)
  const isPresetHidden = showsPresets == false

  if (isPresetHidden) {
    return null
  }

  const presetLabel = readChosenPresetLabel(chosenPreset, words.noPreset)

  return (
    <View style={looks.presetBlock}>
      <PresetList
        chosenPreset={chosenPreset}
        words={words}
        limits={limits}
        onPresetPress={onPresetPress}
      />

      <Text
        accessibilityLabel={nameWithChoice(words.presetCaption, presetLabel)}
        accessibilityLiveRegion="polite"
        style={looks.presetCaption}
      >
        {presetLabel}
      </Text>
    </View>
  )
}

function RangeColumn({
  chosenPreset,
  words,
  limits,
  onPresetPress,
  onSpanSelect,
  pickedSpan,
  showsPresets,
}: RangeColumnProps) {
  const looks = useLooks(describeLooks)
  const locale = useLocale()
  const spanQuery = {
    emptyDay: words.emptyDay,
    endCaption: words.endCaption,
    locale,
    span: pickedSpan,
    startCaption: words.startCaption,
  }
  const edges = readSpanEdges(spanQuery)

  return (
    <View style={looks.column}>
      <View style={looks.spanRow}>
        {edges.map(function showSpanEdge(edge) {
          return (
            <View key={edge.caption} style={looks.spanEdge}>
              <Text style={looks.caption}>{edge.caption}</Text>
              <Text style={looks.dayLabel}>{edge.dayLabel}</Text>
            </View>
          )
        })}
      </View>

      <PresetSection
        chosenPreset={chosenPreset}
        words={words}
        limits={limits}
        onPresetPress={onPresetPress}
        showsPresets={showsPresets}
      />

      <View style={looks.card}>
        <Calendar
          {...limits}
          words={words.calendar ?? {}}
          mode="range"
          onValueChange={onSpanSelect}
          value={pickedSpan}
        />
      </View>
    </View>
  )
}

function MonthFrame({
  isCard,
  words,
  limits,
  onDaySelect,
  pickedDay,
}: MonthFrameProps) {
  const looks = useLooks(describeLooks)
  const month = (
    <Calendar
      {...limits}
      words={words.calendar ?? {}}
      mode="single"
      onValueChange={onDaySelect}
      value={pickedDay}
    />
  )

  const isPlain = isCard == false

  if (isPlain) {
    return month
  }

  return <View style={looks.card}>{month}</View>
}

export function DatePicker({
  words: ownWords = {},
  mode = 'date',
  layout = 'single',
  value,
  defaultValue = null,
  onValueChange,
  onRangeChange,
  minuteStep = 5,
  clock,
  style,
  entrance,
  ...limits
}: DatePickerProps): ReactElement {
  const locale = useLocale()
  const { calendar = {}, time = {} } = ownWords
  const pickerWords = useWords('datePicker', englishWords, ownWords)
  const words = { ...pickerWords, calendar, time }
  const [storedMoment, setStoredMoment] = useState(defaultValue)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [pickedSpan, setPickedSpan] = useState<DateSpan | null>(null)
  const [chosenPreset, setChosenPreset] = useState<string | null>(null)
  const pickedDay = pickMoment(value, storedMoment)

  function writeDay(day: Date) {
    return readLongDayLabel(day, locale)
  }

  function changeMoment(moment: Date | null) {
    setStoredMoment(moment)
    onValueChange?.(moment)
  }

  function handleFieldPress() {
    setIsCalendarOpen(isCalendarOpen == false)
  }

  function handleDaySelect(day: Date) {
    changeMoment(day)
    setIsCalendarOpen(false)
  }

  function handleSpanSelect(span: DateSpan) {
    setPickedSpan(span)
    setChosenPreset(null)
    onRangeChange?.(span)
  }

  function applyPreset(presetLabel: string, dayCount: number) {
    const presetSpan = readPresetSpan(dayCount)

    setPickedSpan(presetSpan)
    setChosenPreset(presetLabel)
    onRangeChange?.(presetSpan)
  }

  if (mode != 'date') {
    return (
      <Entrance preset={entrance} style={style}>
        <MomentFields
          clock={clock}
          dayLimits={limits}
          words={words}
          minuteStep={minuteStep}
          mode={mode}
          moment={pickedDay}
          writeDay={writeDay}
          onMomentChange={changeMoment}
        />
      </Entrance>
    )
  }

  switch (layout) {
    case 'single':
      return (
        <Entrance preset={entrance} style={style}>
          <DateFieldColumn
            isCalendarOpen={isCalendarOpen}
            words={words}
            limits={limits}
            onDaySelect={handleDaySelect}
            onFieldPress={handleFieldPress}
            pickedDay={pickedDay}
          />
        </Entrance>
      )

    case 'rangePresets':
      return (
        <Entrance preset={entrance} style={style}>
          <RangeColumn
            chosenPreset={chosenPreset}
            words={words}
            limits={limits}
            onPresetPress={applyPreset}
            onSpanSelect={handleSpanSelect}
            pickedSpan={pickedSpan}
            showsPresets={true}
          />
        </Entrance>
      )

    case 'calendar':
      return (
        <Entrance preset={entrance} style={style}>
          <MonthFrame
            isCard={false}
            words={words}
            limits={limits}
            onDaySelect={handleDaySelect}
            pickedDay={pickedDay}
          />
        </Entrance>
      )

    case 'calendarCard':
      return (
        <Entrance preset={entrance} style={style}>
          <MonthFrame
            isCard={true}
            words={words}
            limits={limits}
            onDaySelect={handleDaySelect}
            pickedDay={pickedDay}
          />
        </Entrance>
      )

    case 'range':
      return (
        <Entrance preset={entrance} style={style}>
          <RangeColumn
            chosenPreset={chosenPreset}
            words={words}
            limits={limits}
            onPresetPress={applyPreset}
            onSpanSelect={handleSpanSelect}
            pickedSpan={pickedSpan}
            showsPresets={false}
          />
        </Entrance>
      )
  }
}

const hairline = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    column: {
      alignSelf: 'stretch',
      gap: design.dialogGap,
      maxWidth: design.dialogMaxWidth,
      width: '100%',
    },
    fieldRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.actionGap,
    },
    field: {
      backgroundColor: design.background,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      borderWidth: hairline,
      flexGrow: 1,
      height: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
    },
    fieldWords: {
      flex: 1,
    },
    fieldLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    placeholderLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    spanRow: {
      flexDirection: 'row',
      gap: design.dialogGap,
    },
    spanEdge: {
      flexGrow: 1,
      gap: design.captionGap,
    },
    caption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    dayLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    presetBlock: {
      gap: design.actionGap,
    },
    presetRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
    preset: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      borderWidth: hairline,
      height: design.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingSmall,
    },
    restingPreset: {
      backgroundColor: design.card,
      borderColor: design.border,
    },
    chosenPreset: {
      backgroundColor: design.primary,
      borderColor: design.primary,
    },
    disabledPreset: {
      opacity: design.disabledOpacity,
    },
    presetLabel: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    restingPresetLabel: {
      color: design.foreground,
    },
    chosenPresetLabel: {
      color: design.primaryForeground,
    },
    presetCaption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    card: {
      alignSelf: 'flex-start',
      backgroundColor: design.card,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderWidth: hairline,
      padding: design.dialogPadding,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickMoment(
  value: Date | null | undefined,
  storedMoment: Date | null,
): Date | null {
  if (value === undefined) {
    return storedMoment
  }

  return value
}

// The last days up to and with today.
function readPresetSpan(dayCount: number) {
  const today = new Date()
  const year = today.getFullYear()
  const monthIndex = today.getMonth()
  const todayDate = today.getDate()

  return {
    from: new Date(year, monthIndex, todayDate - dayCount + 1),
    to: new Date(year, monthIndex, todayDate),
  }
}

function readLongDayLabel(day: Date, locale: string | undefined): string {
  const dayFormatter = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return dayFormatter.format(day)
}

function readDayOrEmpty(
  day: Date | null,
  emptyLabel: string,
  locale: string | undefined,
): string {
  const isDayMissing = day == null

  if (isDayMissing) {
    return emptyLabel
  }

  return readLongDayLabel(day, locale)
}

function readChosenPresetLabel(
  chosenPreset: string | null,
  emptyPreset: string,
): string {
  const isPresetMissing = chosenPreset == null

  if (isPresetMissing) {
    return emptyPreset
  }

  return chosenPreset
}

function readSpanEdges(query: SpanEdgeQuery): readonly SpanEdgeView[] {
  const span = query.span
  const isSpanMissing = span == null

  if (isSpanMissing) {
    return [
      { caption: query.startCaption, dayLabel: query.emptyDay },
      { caption: query.endCaption, dayLabel: query.emptyDay },
    ]
  }

  const { emptyDay, locale } = query
  const startLabel = readDayOrEmpty(span.from, emptyDay, locale)
  const endLabel = readDayOrEmpty(span.to, emptyDay, locale)

  return [
    { caption: query.startCaption, dayLabel: startLabel },
    { caption: query.endCaption, dayLabel: endLabel },
  ]
}

function pickFieldInk(isDayMissing: boolean, looks: Looks): TextStyle {
  if (isDayMissing) {
    return looks.placeholderLabel
  }

  return looks.fieldLabel
}

function pickPresetPlate(isChosen: boolean, looks: Looks): ViewStyle {
  if (isChosen) {
    return looks.chosenPreset
  }

  return looks.restingPreset
}

function pickPresetInk(isChosen: boolean, looks: Looks): TextStyle {
  if (isChosen) {
    return looks.chosenPresetLabel
  }

  return looks.restingPresetLabel
}

prepareLooks(describeLooks)
