import { type ReactElement, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Calendar } from './calendar'
import { Entrance, type EntrancePreset } from './entrance'
import { ChevronDownMark } from './marks'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface DateSpan {
  from: Date | null
  to: Date | null
}

interface DatePickerLabels {
  openCalendar: string
  placeholder: string
  timeLabel: string
  startCaption: string
  endCaption: string
  emptyDay: string
  today: string
  lastSevenDays: string
  lastThirtyDays: string
  presetCaption: string
  noPreset: string
}

type DatePickerLayout =
  'single' | 'dateTime' | 'rangePresets' | 'calendar' | 'calendarCard' | 'range'

interface DatePreset {
  dayCount: number
  label: string
}

interface SpanEdgeQuery {
  emptyDay: string
  endCaption: string
  span: DateSpan | null
  startCaption: string
}

interface SpanEdgeView {
  caption: string
  dayLabel: string
}

interface TimeLineProps {
  showsTime: boolean
  timeLabel: string
}

interface OpenMonthProps {
  isOpen: boolean
  onDaySelect: (day: Date) => void
  pickedDay: Date | null
}

interface DateFieldColumnProps {
  isCalendarOpen: boolean
  labels: DatePickerLabels
  onDaySelect: (day: Date) => void
  onFieldPress: () => void
  pickedDay: Date | null
  showsTime: boolean
}

interface PresetButtonProps {
  chosenPreset: string | null
  dayCount: number
  label: string
  onPresetPress: (presetLabel: string, dayCount: number) => void
}

interface PresetListProps {
  chosenPreset: string | null
  labels: DatePickerLabels
  onPresetPress: (presetLabel: string, dayCount: number) => void
}

interface PresetSectionProps {
  chosenPreset: string | null
  labels: DatePickerLabels
  onPresetPress: (presetLabel: string, dayCount: number) => void
  showsPresets: boolean
}

interface RangeColumnProps {
  chosenPreset: string | null
  labels: DatePickerLabels
  onPresetPress: (presetLabel: string, dayCount: number) => void
  onSpanSelect: (span: DateSpan) => void
  pickedSpan: DateSpan | null
  showsPresets: boolean
}

interface MonthFrameProps {
  isCard: boolean
  onDaySelect: (day: Date) => void
  pickedDay: Date | null
}

interface DatePickerProps {
  labels: DatePickerLabels
  layout: DatePickerLayout
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function TimeLine({ showsTime, timeLabel }: TimeLineProps) {
  const looks = useLooks(describeLooks)
  const isTimeHidden = showsTime == false

  if (isTimeHidden) {
    return null
  }

  return <Text style={looks.timeLabel}>{timeLabel}</Text>
}

function OpenMonth({ isOpen, onDaySelect, pickedDay }: OpenMonthProps) {
  const looks = useLooks(describeLooks)
  const isClosed = isOpen == false

  if (isClosed) {
    return null
  }

  return (
    <View style={looks.openMonth}>
      <Calendar mode="single" onValueChange={onDaySelect} value={pickedDay} />
    </View>
  )
}

function DateFieldColumn({
  isCalendarOpen,
  labels,
  onDaySelect,
  onFieldPress,
  pickedDay,
  showsTime,
}: DateFieldColumnProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isDayMissing = pickedDay == null
  const fieldText = readDayOrEmpty(pickedDay, labels.placeholder)
  const fieldInk = pickFieldInk(isDayMissing, looks)

  return (
    <View style={looks.column}>
      <View style={looks.fieldRow}>
        <Pressable
          accessibilityLabel={labels.openCalendar}
          accessibilityRole="button"
          onPress={onFieldPress}
          style={looks.field}
        >
          <Text numberOfLines={1} style={[looks.fieldWords, fieldInk]}>
            {fieldText}
          </Text>
          <ChevronDownMark color={theme.mutedForeground} />
        </Pressable>

        <TimeLine showsTime={showsTime} timeLabel={labels.timeLabel} />
      </View>

      <OpenMonth
        isOpen={isCalendarOpen}
        onDaySelect={onDaySelect}
        pickedDay={pickedDay}
      />
    </View>
  )
}

function PresetButton({
  chosenPreset,
  dayCount,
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
      accessibilityState={{ selected: isChosen }}
      onPress={handlePresetPress}
      style={[looks.preset, plate]}
    >
      <Text style={[looks.presetLabel, ink]}>{label}</Text>
    </Pressable>
  )
}

function PresetList({ chosenPreset, labels, onPresetPress }: PresetListProps) {
  const looks = useLooks(describeLooks)
  const todayDayCount = 1
  const lastSevenDayCount = 7
  const lastThirtyDayCount = 30
  const presets: readonly DatePreset[] = [
    { dayCount: todayDayCount, label: labels.today },
    { dayCount: lastSevenDayCount, label: labels.lastSevenDays },
    { dayCount: lastThirtyDayCount, label: labels.lastThirtyDays },
  ]

  function showPreset(preset: DatePreset) {
    return (
      <PresetButton
        chosenPreset={chosenPreset}
        dayCount={preset.dayCount}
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
  labels,
  onPresetPress,
  showsPresets,
}: PresetSectionProps) {
  const looks = useLooks(describeLooks)
  const isPresetHidden = showsPresets == false

  if (isPresetHidden) {
    return null
  }

  const presetLabel = readChosenPresetLabel(chosenPreset, labels.noPreset)

  return (
    <View style={looks.presetBlock}>
      <PresetList
        chosenPreset={chosenPreset}
        labels={labels}
        onPresetPress={onPresetPress}
      />

      <Text
        accessibilityLabel={labels.presetCaption}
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
  labels,
  onPresetPress,
  onSpanSelect,
  pickedSpan,
  showsPresets,
}: RangeColumnProps) {
  const looks = useLooks(describeLooks)
  const spanQuery = {
    emptyDay: labels.emptyDay,
    endCaption: labels.endCaption,
    span: pickedSpan,
    startCaption: labels.startCaption,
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
        labels={labels}
        onPresetPress={onPresetPress}
        showsPresets={showsPresets}
      />

      <View style={looks.card}>
        <Calendar
          mode="range"
          onValueChange={onSpanSelect}
          value={pickedSpan}
        />
      </View>
    </View>
  )
}

function MonthFrame({ isCard, onDaySelect, pickedDay }: MonthFrameProps) {
  const looks = useLooks(describeLooks)
  const month = (
    <Calendar mode="single" onValueChange={onDaySelect} value={pickedDay} />
  )

  const isPlain = isCard == false

  if (isPlain) {
    return month
  }

  return <View style={looks.card}>{month}</View>
}

export function DatePicker({
  labels,
  layout,
  style,
  entrance = 'rise',
}: DatePickerProps): ReactElement {
  const [pickedDay, setPickedDay] = useState<Date | null>(null)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [pickedSpan, setPickedSpan] = useState<DateSpan | null>(null)
  const [chosenPreset, setChosenPreset] = useState<string | null>(null)

  function handleFieldPress() {
    setIsCalendarOpen(true)
  }

  function handleDaySelect(day: Date) {
    setPickedDay(day)
    setIsCalendarOpen(false)
  }

  function handleSpanSelect(span: DateSpan) {
    setPickedSpan(span)
    setChosenPreset(null)
  }

  function applyPreset(presetLabel: string, dayCount: number) {
    const today = new Date()
    const year = today.getFullYear()
    const monthIndex = today.getMonth()
    const todayDate = today.getDate()

    const daysBeforeToday = dayCount - 1
    const startDate = todayDate - daysBeforeToday
    const startDay = new Date(year, monthIndex, startDate)
    const endDay = new Date(year, monthIndex, todayDate)

    setPickedSpan({ from: startDay, to: endDay })
    setChosenPreset(presetLabel)
  }

  switch (layout) {
    case 'single':
      return (
        <Entrance preset={entrance} style={style}>
          <DateFieldColumn
            isCalendarOpen={isCalendarOpen}
            labels={labels}
            onDaySelect={handleDaySelect}
            onFieldPress={handleFieldPress}
            pickedDay={pickedDay}
            showsTime={false}
          />
        </Entrance>
      )

    case 'dateTime':
      return (
        <Entrance preset={entrance} style={style}>
          <DateFieldColumn
            isCalendarOpen={isCalendarOpen}
            labels={labels}
            onDaySelect={handleDaySelect}
            onFieldPress={handleFieldPress}
            pickedDay={pickedDay}
            showsTime={true}
          />
        </Entrance>
      )

    case 'rangePresets':
      return (
        <Entrance preset={entrance} style={style}>
          <RangeColumn
            chosenPreset={chosenPreset}
            labels={labels}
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
            labels={labels}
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    column: {
      alignSelf: 'stretch',
      gap: theme.dialogGap,
      maxWidth: theme.dialogMaxWidth,
      width: '100%',
    },
    openMonth: {
      alignItems: 'center',
    },
    fieldRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: theme.actionGap,
    },
    field: {
      backgroundColor: theme.background,
      borderColor: theme.input,
      borderRadius: theme.radiusMedium,
      borderWidth: hairline,
      flexGrow: 1,
      height: theme.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      paddingHorizontal: theme.fieldPaddingHorizontal,
    },
    fieldWords: {
      flex: 1,
    },
    fieldLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    placeholderLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    timeLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    spanRow: {
      flexDirection: 'row',
      gap: theme.dialogGap,
    },
    spanEdge: {
      flexGrow: 1,
      gap: theme.captionGap,
    },
    caption: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    dayLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    presetBlock: {
      gap: theme.actionGap,
    },
    presetRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    preset: {
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      borderWidth: hairline,
      height: theme.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: theme.buttonPaddingSmall,
    },
    restingPreset: {
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
    chosenPreset: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    presetLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    restingPresetLabel: {
      color: theme.foreground,
    },
    chosenPresetLabel: {
      color: theme.primaryForeground,
    },
    presetCaption: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    card: {
      alignSelf: 'flex-start',
      backgroundColor: theme.card,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      borderWidth: hairline,
      padding: theme.dialogPadding,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readLongDayLabel(day: Date): string {
  const dayFormatter = new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return dayFormatter.format(day)
}

function readDayOrEmpty(day: Date | null, emptyLabel: string): string {
  const isDayMissing = day == null

  if (isDayMissing) {
    return emptyLabel
  }

  return readLongDayLabel(day)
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

  const startLabel = readDayOrEmpty(span.from, query.emptyDay)
  const endLabel = readDayOrEmpty(span.to, query.emptyDay)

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
