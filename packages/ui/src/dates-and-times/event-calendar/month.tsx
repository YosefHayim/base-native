import { type ComponentRef, useLayoutEffect, useRef, useState } from 'react'
import {
  type DimensionValue,
  type KeyDownEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import { EventBars, LANE_HEIGHT } from './event-calendar-bars'
import { type EventTools, readArrowMove } from './event-calendar-handle'
import { DayNumber } from './event-calendar-hours'
import { limitBars, listEventsOfDay, placeBars } from './event-calendar-places'
import {
  type CalendarEvent,
  countDaysBetween,
  isDayLong,
} from './event-calendar-times'
import { DAYS_IN_WEEK } from './time-units'
import { addDays } from './week-strip-days'

interface EventMonthProps {
  weeks: readonly (readonly Date[])[]
  date: Date
  events: readonly CalendarEvent[]
  isNarrow: boolean
  tools: EventTools
  onDateChange: (day: Date) => void
  onDayPress: (day: Date) => void
}

interface DayCellProps {
  day: Date
  date: Date
  eventCount: number
  isNarrow: boolean
  // The arrow keys moved here, so the focus comes along.
  wantsFocus: boolean
  tools: EventTools
  onPress: (day: Date) => void
  onArrow: (dayCount: number) => void
}

const NUMBER_HEIGHT = 34
const SHOWN_LANES = 3
const WIDE_ROW_HEIGHT = NUMBER_HEIGHT + SHOWN_LANES * LANE_HEIGHT + 6
const NARROW_ROW_HEIGHT = 58
const MARK_LANE_HEIGHT = 5

export function EventMonth({
  weeks,
  date,
  events,
  isNarrow,
  tools,
  onDateChange,
  onDayPress,
}: EventMonthProps) {
  const styles = useStyles(createStyles)
  const [dateFromKeys, setDateFromKeys] = useState<Date | null>(null)
  const firstWeek = weeks[0] ?? []
  let rowHeight = WIDE_ROW_HEIGHT

  if (isNarrow) {
    rowHeight = NARROW_ROW_HEIGHT
  }

  function moveDate(dayCount: number) {
    const nextDate = addDays(date, dayCount)

    setDateFromKeys(nextDate)
    onDateChange(nextDate)
  }

  // On a phone a press shows the events of the day below the month.
  function pressDay(day: Date) {
    if (isNarrow) {
      onDateChange(day)
      return
    }

    onDayPress(day)
  }

  return (
    <View style={styles.frame}>
      <View aria-hidden style={styles.weekdays}>
        {firstWeek.map(function drawWeekday(day) {
          return (
            <Text key={day.getTime()} style={styles.weekday}>
              {isNarrow && tools.writer.narrowWeekday(day)}
              {isNarrow == false && tools.writer.weekday(day)}
            </Text>
          )
        })}
      </View>

      <View>
        {weeks.map(function drawWeek(days) {
          return (
            <View
              key={days[0]?.getTime()}
              style={[styles.week, { height: rowHeight }]}
            >
              {days.map(function drawDay(day) {
                return (
                  <DayCell
                    date={date}
                    day={day}
                    eventCount={listEventsOfDay(events, day).length}
                    isNarrow={isNarrow}
                    key={day.getTime()}
                    onArrow={moveDate}
                    onPress={pressDay}
                    tools={tools}
                    wantsFocus={
                      dateFromKeys != null &&
                      countDaysBetween(day, date) == 0 &&
                      countDaysBetween(day, dateFromKeys) == 0
                    }
                  />
                )
              })}

              {isNarrow && <WeekMarks days={days} events={events} />}
            </View>
          )
        })}

        {isNarrow == false && (
          <EventBars
            events={events}
            laneLimit={SHOWN_LANES}
            laneTop={NUMBER_HEIGHT}
            onMorePress={onDayPress}
            rowHeight={rowHeight}
            rows={weeks}
            tools={tools}
          />
        )}
      </View>

      {isNarrow && <DayList date={date} events={events} tools={tools} />}
    </View>
  )
}

function DayCell({
  day,
  date,
  eventCount,
  isNarrow,
  wantsFocus,
  tools,
  onPress,
  onArrow,
}: DayCellProps) {
  const styles = useStyles(createStyles)
  const cellRef = useRef<ComponentRef<typeof View>>(null)
  const isChosen = countDaysBetween(day, date) == 0
  const isOutside = day.getMonth() != date.getMonth()
  let tabIndex: 0 | -1 = -1

  if (isChosen) {
    tabIndex = 0
  }

  useLayoutEffect(
    function takeFocus() {
      if (wantsFocus) {
        cellRef.current?.focus()
      }
    },
    [wantsFocus],
  )

  function pressCell() {
    onPress(day)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const arrow = readArrowMove(event.nativeEvent.key, tools.isRightToLeft)

    if (arrow != null) {
      event.preventDefault()
      onArrow(arrow.across + arrow.down * DAYS_IN_WEEK)
    }
  }

  return (
    <Pressable
      accessibilityLabel={`${tools.writer.longDay(day)}, ${tools.words.events(eventCount)}`}
      accessibilityRole="button"
      aria-selected={isChosen}
      onKeyDown={handleKeyDown}
      onPress={pressCell}
      ref={cellRef}
      style={[
        styles.cell,
        isNarrow && styles.narrowCell,
        isNarrow && isChosen && styles.chosenCell,
        isOutside && styles.outsideCell,
      ]}
      {...(Platform.OS == 'web' && { tabIndex })}
    >
      <DayNumber day={day} now={tools.now} />
    </Pressable>
  )
}

interface WeekMarksProps {
  days: readonly Date[]
  events: readonly CalendarEvent[]
}

// A phone has no room for titles, so every event is a small line.
function WeekMarks({ days, events }: WeekMarksProps) {
  const styles = useStyles(createStyles)
  const { bars, hiddenCounts } = limitBars(
    placeBars(events, days),
    days.length,
    SHOWN_LANES,
  )

  return (
    <View aria-hidden pointerEvents="none" style={styles.marks}>
      {bars.map(function drawMark(bar) {
        const columnCount = bar.lastColumn - bar.firstColumn + 1
        const place = {
          top: bar.lane * MARK_LANE_HEIGHT,
          start: toPercent(bar.firstColumn / days.length),
          width: toPercent(columnCount / days.length),
        }

        return (
          <View key={bar.event.id} style={[styles.markPlace, place]}>
            <View
              style={[
                styles.mark,
                isDayLong(bar.event) == false && styles.shortMark,
                bar.event.calendar != null && {
                  backgroundColor: bar.event.calendar.color,
                },
              ]}
            />
          </View>
        )
      })}

      {hiddenCounts.map(function drawMore(count, column) {
        if (count == 0) {
          return null
        }

        const place = {
          top: (SHOWN_LANES - 1) * MARK_LANE_HEIGHT - 2,
          start: toPercent(column / days.length),
          width: toPercent(1 / days.length),
        }

        return (
          <Text
            allowFontScaling={false}
            key={days[column]?.getTime()}
            style={[styles.moreMarks, place]}
          >
            +{count}
          </Text>
        )
      })}
    </View>
  )
}

interface DayListProps {
  date: Date
  events: readonly CalendarEvent[]
  tools: EventTools
}

function DayList({ date, events, tools }: DayListProps) {
  const styles = useStyles(createStyles)
  const { writer, words, isPressable } = tools
  const eventsOfDay = listEventsOfDay(events, date)

  return (
    <View style={styles.list}>
      <Text style={styles.listTitle}>{writer.longDay(date)}</Text>

      {eventsOfDay.length == 0 && (
        <Text style={styles.nothing}>{words.nothing}</Text>
      )}

      {eventsOfDay.map(function drawEvent(event) {
        function pressEvent() {
          tools.onPress(event.id)
        }

        return (
          <Pressable
            accessibilityLabel={writer.eventWords(event)}
            accessibilityRole="button"
            disabled={isPressable == false}
            key={event.id}
            onPress={pressEvent}
            style={styles.listRow}
          >
            <View
              style={[
                styles.listLine,
                event.calendar != null && {
                  backgroundColor: event.calendar.color,
                },
              ]}
            />
            <View aria-hidden style={styles.listWords}>
              <Text numberOfLines={1} style={styles.listName}>
                {event.title}
              </Text>
              {event.calendar != null && (
                <Text numberOfLines={1} style={styles.listTime}>
                  {event.calendar.name}
                </Text>
              )}
            </View>
            <Text aria-hidden style={styles.listTime}>
              {event.allDay && words.allDay}
              {event.allDay != true && writer.time(event.from)}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function toPercent(share: number): DimensionValue {
  return `${share * 100}%`
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      flexGrow: 1,
    },
    weekdays: {
      flexDirection: 'row',
      paddingBottom: 6,
    },
    weekday: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
      textAlign: 'center',
    },
    week: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    cell: {
      flex: 1,
      alignItems: 'center',
      paddingTop: 4,
      borderRadius: Math.min(design.radiusMedium, 8),
      borderCurve: 'continuous',
    },
    narrowCell: {
      paddingTop: 5,
    },
    chosenCell: {
      backgroundColor: design.secondary,
    },
    outsideCell: {
      opacity: 0.45,
    },
    marks: {
      position: 'absolute',
      top: 36,
      start: 0,
      end: 0,
      height: 16,
    },
    markPlace: {
      position: 'absolute',
      alignItems: 'center',
      paddingHorizontal: 4,
    },
    mark: {
      alignSelf: 'stretch',
      height: 3,
      borderRadius: 1.5,
      backgroundColor: design.primary,
    },
    shortMark: {
      alignSelf: 'center',
      width: 12,
    },
    moreMarks: {
      position: 'absolute',
      color: design.mutedForeground,
      fontSize: 9,
      fontWeight: '600',
      lineHeight: 10,
      textAlign: 'center',
    },
    list: {
      gap: 2,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    listTitle: {
      paddingBottom: 4,
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
    },
    nothing: {
      minHeight: 44,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 44,
    },
    listRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minHeight: 44,
    },
    listLine: {
      width: 3,
      height: 22,
      borderRadius: 1.5,
      backgroundColor: design.primary,
    },
    listWords: {
      flex: 1,
      minWidth: 0,
      paddingVertical: 4,
    },
    listName: {
      color: design.foreground,
      fontSize: 15,
    },
    listTime: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
