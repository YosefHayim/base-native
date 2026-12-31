import { useId, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useLanguage,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords, WeekStart } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { PlusIcon } from '../icons/single/plus-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Tabs, TabsList, TabsTrigger } from '../navigation/tabs'
import { Text } from '../words-and-labels/text'
import { listMonthWeeks, readWeekdayNumber } from './calendar-days'
import type { EventTools } from './event-calendar-handle'
import { EventHours } from './event-calendar-hours'
import { EventMonth } from './event-calendar-month'
import { EventCalendarPage, EventDayStrip } from './event-calendar-parts'
import { pickShownDays } from './event-calendar-places'
import { EventSources, listSources } from './event-calendar-sources'
import {
  type CalendarEvent,
  countDaysBetween,
  type EventMove,
  isSameTime,
  moveEvent,
  readTimeOnDay,
} from './event-calendar-times'
import { pickWeekStart } from './event-calendar-week'
import {
  createCalendarWriter,
  type EventCalendarWords,
  englishEventCalendarWords,
} from './event-calendar-words'
import { MovedNotice } from './moved-notice'
import { addDays, listWeekDays, startOfWeek } from './week-strip-days'

export type {
  CalendarEvent,
  CalendarEventVariant,
  EventSource,
} from './event-calendar-times'
export type { EventCalendarWords } from './event-calendar-words'

export type EventCalendarView = 'month' | 'week' | 'day'

interface EventCalendarProps {
  events?: readonly CalendarEvent[]
  defaultEvents?: readonly CalendarEvent[]
  onEventChange?: (event: CalendarEvent, before: CalendarEvent) => void
  onEventPress?: (event: CalendarEvent) => void
  onLiftedChange?: (lifted: boolean) => void
  onAdd?: (from: Date) => void
  view?: EventCalendarView
  defaultView?: EventCalendarView
  onViewChange?: (view: EventCalendarView) => void
  date?: Date
  defaultDate?: Date
  onDateChange?: (date: Date) => void
  now?: Date
  startHour?: number
  step?: number
  weekStartsOn?: WeekStart
  words?: SomeWords<EventCalendarWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LastChange {
  before: CalendarEvent
  after: CalendarEvent
}

const NO_EVENTS: readonly CalendarEvent[] = []
const LEAST_WIDE_WIDTH = 560
const LEAST_WIDTH_FOR_THREE_DAYS = 340
const LEAST_WIDTH_FOR_LONG_MONTH = 300

export function EventCalendar({
  events,
  defaultEvents = NO_EVENTS,
  onEventChange,
  onEventPress,
  onLiftedChange,
  onAdd,
  view,
  defaultView = 'week',
  onViewChange,
  date,
  defaultDate,
  onDateChange,
  now,
  startHour = 8,
  step = 15,
  weekStartsOn,
  words: passedWords,
  disabled = false,
  style,
  entrance,
}: EventCalendarProps) {
  const styles = useStyles(createStyles)
  const language = useLanguage()
  const locale = useLocale()
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const hintId = useId()

  const [ownEvents, setOwnEvents] = useState(defaultEvents)
  const [shownView, changeView] = useOwnValue(view, defaultView, onViewChange)
  const [shownDate, changeDate] = useOwnValue(
    date,
    function readFirstDate() {
      return pickFirstDate(defaultDate, now, events ?? defaultEvents)
    },
    onDateChange,
  )
  const [stepped, setStepped] = useState({ id: '', count: 0 })
  const [lastChange, setLastChange] = useState<LastChange | null>(null)
  const [hiddenNames, setHiddenNames] = useState<readonly string[]>([])
  const [width, setWidth] = useState(0)

  const allEvents = events ?? ownEvents
  const sources = listSources(allEvents)
  const shownEvents = allEvents.filter(function isShownEvent({ calendar }) {
    return calendar == null || hiddenNames.includes(calendar.name) == false
  })
  const allLabels = useWords(
    'eventCalendar',
    englishEventCalendarWords,
    passedWords,
  )
  const writer = createCalendarWriter(locale)
  const isNarrow = width < LEAST_WIDE_WIDTH

  const weekStart = pickWeekStart(language, weekStartsOn)
  const weekDays = listWeekDays(
    startOfWeek(shownDate, readWeekdayNumber(weekStart)),
  )
  const shownDays = listShownDays()

  // Events the app holds can only move when the app hears about it.
  const isChangeable =
    disabled == false && (events == null || onEventChange != null)

  function listShownDays(): readonly Date[] {
    if (shownView == 'day') {
      return [shownDate]
    }

    if (isNarrow) {
      const chosenColumn = weekDays.findIndex(function isChosen(day) {
        return countDaysBetween(day, shownDate) == 0
      })

      const dayCount = countDaysWithRoom(width)

      return pickShownDays(weekDays, chosenColumn, dayCount)
    }

    return weekDays
  }

  function findEvent(id: string) {
    return allEvents.find(function hasId(event) {
      return event.id == id
    })
  }

  function replaceEvent(event: CalendarEvent, before: CalendarEvent) {
    setOwnEvents(function replaceOne(currentEvents) {
      return currentEvents.map(function pickEvent(currentEvent) {
        if (currentEvent.id == event.id) {
          return event
        }

        return currentEvent
      })
    })

    onEventChange?.(event, before)
  }

  function changeEvent(id: string, move: EventMove) {
    const before = findEvent(id)

    if (before == null || isChangeable == false) {
      return
    }

    const after = moveEvent(before, move, step)

    if (isSameTime(before, after)) {
      return
    }

    replaceEvent(after, before)
    vibrate('tick')
    rememberChange({ before, after })
  }

  // Several steps with the keys are one change, so one press takes all back.
  function rememberChange({ before, after }: LastChange) {
    if (lastChange != null && isSameTime(lastChange.after, before)) {
      if (lastChange.after.id == before.id) {
        setLastChange({ before: lastChange.before, after })
        return
      }
    }

    setLastChange({ before, after })
  }

  function dropEvent(id: string, move: EventMove) {
    setStepped({ id: '', count: 0 })
    changeEvent(id, move)
  }

  function stepEvent(id: string, move: EventMove) {
    changeEvent(id, move)
    setStepped(function countStep(current) {
      return { id, count: current.count + 1 }
    })
  }

  // Gives back only the time, so a title the app changed meanwhile stays.
  function takeBack() {
    if (lastChange == null) {
      return
    }

    const { from, to, id } = lastChange.before
    const event = findEvent(id)

    if (event != null) {
      replaceEvent({ ...event, from, to }, event)
    }

    setLastChange(null)
  }

  function pressEvent(id: string) {
    const event = findEvent(id)

    if (event != null && disabled == false) {
      onEventPress?.(event)
    }
  }

  function toggleSource(name: string) {
    if (hiddenNames.includes(name) == false) {
      setHiddenNames([...hiddenNames, name])
      return
    }

    const namesLeft = hiddenNames.filter(function isOther(hiddenName) {
      return hiddenName != name
    })

    setHiddenNames(namesLeft)
  }

  function goToDate(nextDate: Date) {
    setLastChange(null)
    setStepped({ id: '', count: 0 })
    changeDate(nextDate)
  }

  function chooseView(nextView: EventCalendarView) {
    setLastChange(null)
    setStepped({ id: '', count: 0 })
    changeView(nextView)
  }

  function chooseTab(name: string) {
    if (name == 'month' || name == 'week' || name == 'day') {
      chooseView(name)
    }
  }

  function openDay(day: Date) {
    goToDate(day)
    chooseView('day')
  }

  function turnPage(direction: 1 | -1) {
    if (shownView == 'day') {
      goToDate(addDays(shownDate, direction))
      return
    }

    if (shownView == 'week') {
      goToDate(addDays(shownDate, direction * 7))
      return
    }

    goToDate(shiftMonthKeepingDay(shownDate, direction))
  }

  function goBack() {
    turnPage(-1)
  }

  function goForward() {
    turnPage(1)
  }

  function goToToday() {
    if (now != null) {
      goToDate(readTimeOnDay(now, 0))
    }
  }

  function addFromButton() {
    onAdd?.(readTimeOnDay(shownDate, (startHour + 1) * 60))
  }

  function rememberWidth({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width)
  }

  const tools: EventTools = {
    words: allLabels,
    writer,
    now,
    step,
    isRightToLeft,
    isChangeable,
    isPressable: disabled == false && onEventPress != null,
    hintId,
    stepped,
    onMove: dropEvent,
    onStep: stepEvent,
    onPress: pressEvent,
    onLiftedChange,
  }

  const title = writeTitle()

  function writeMonth(day: Date) {
    if (width < LEAST_WIDTH_FOR_LONG_MONTH) {
      return writer.shortMonthAndYear(day)
    }

    return writer.monthAndYear(day)
  }

  function writeTitle() {
    if (shownView == 'day' && width < LEAST_WIDTH_FOR_THREE_DAYS) {
      return writer.shortDay(shownDate)
    }

    if (shownView == 'day') {
      return writer.longDay(shownDate)
    }

    if (shownView == 'week') {
      const middleDay = weekDays[3] ?? shownDate

      return writeMonth(middleDay)
    }

    return writeMonth(shownDate)
  }

  // The line is only true while the event is still where it was put.
  function readShownChange() {
    if (lastChange == null) {
      return null
    }

    const event = findEvent(lastChange.after.id)

    if (event == null || isSameTime(event, lastChange.after) == false) {
      return null
    }

    return event
  }

  const changedEvent = readShownChange()
  let changeWords = ''

  if (changedEvent != null) {
    changeWords = writer.spanWithDay(changedEvent)
  }

  const viewChoice = (
    <Tabs
      entrance="none"
      onValueChange={chooseTab}
      style={isNarrow && styles.wideTabs}
      value={shownView}
    >
      <TabsList style={isNarrow && styles.wideTabs}>
        <TabsTrigger style={isNarrow && styles.wideTab} value="month">
          {allLabels.month}
        </TabsTrigger>
        <TabsTrigger style={isNarrow && styles.wideTab} value="week">
          {allLabels.week}
        </TabsTrigger>
        <TabsTrigger style={isNarrow && styles.wideTab} value="day">
          {allLabels.day}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )

  const isTodayShown = now != null && isShown(now)

  function isShown(day: Date) {
    if (shownView == 'month') {
      return (
        day.getMonth() == shownDate.getMonth() &&
        day.getFullYear() == shownDate.getFullYear()
      )
    }

    return shownDays.some(function isDay(shownDay) {
      return countDaysBetween(shownDay, day) == 0
    })
  }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View
        onLayout={rememberWidth}
        style={[styles.inside, disabled && styles.disabled]}
      >
        <View style={styles.header}>
          <Text
            aria-live="polite"
            numberOfLines={1}
            role="heading"
            style={[styles.title, isNarrow && styles.narrowTitle]}
          >
            {title}
          </Text>

          {isNarrow == false && viewChoice}

          <View style={styles.buttons}>
            {now != null && isTodayShown == false && (
              <Button
                entrance="none"
                label={allLabels.today}
                onPress={goToToday}
                size="sm"
                variant="outline"
              />
            )}
            <Button
              entrance="none"
              icon={pickBackMark(isRightToLeft)}
              label={allLabels.previous}
              onPress={goBack}
              size="icon-sm"
              variant="ghost"
            />
            <Button
              entrance="none"
              icon={pickBackMark(isRightToLeft == false)}
              label={allLabels.next}
              onPress={goForward}
              size="icon-sm"
              variant="ghost"
            />
            {onAdd != null && disabled == false && (
              <Button
                entrance="none"
                icon={<PlusIcon width={16} />}
                label={allLabels.add}
                onPress={addFromButton}
                size="icon-sm"
                variant="outline"
              />
            )}
          </View>
        </View>

        {isNarrow && viewChoice}

        {sources.length > 0 && (
          <EventSources
            hiddenNames={hiddenNames}
            onToggle={toggleSource}
            sources={sources}
          />
        )}

        <EventCalendarPage
          isRightToLeft={isRightToLeft}
          pageKey={readPageKey(shownView, shownDays[0] ?? shownDate, shownDate)}
          view={shownView}
        >
          {shownView == 'month' && (
            <EventMonth
              date={shownDate}
              events={shownEvents}
              isNarrow={isNarrow}
              onDateChange={goToDate}
              onDayPress={openDay}
              tools={tools}
              weeks={listWeeksOfMonth(shownDate, weekStart)}
            />
          )}

          {shownView != 'month' && (shownView == 'day' || isNarrow) && (
            <EventDayStrip
              date={shownDate}
              events={shownEvents}
              onDayPress={goToDate}
              shownDays={shownDays}
              tools={tools}
              weekDays={weekDays}
            />
          )}

          {shownView != 'month' && (
            <EventHours
              days={shownDays}
              events={shownEvents}
              hasHeads={shownView == 'week'}
              hasSmallHeads={isNarrow}
              onDayPress={openDay}
              onEmptyPress={pickAddPress(onAdd, disabled)}
              startHour={startHour}
              tools={tools}
            />
          )}
        </EventCalendarPage>

        {changedEvent != null && (
          <MovedNotice
            actions={[{ label: allLabels.undo, onPress: takeBack }]}
            key={changedEvent.id}
            title={changedEvent.title}
            words={changeWords}
          />
        )}

        {Platform.OS == 'web' && (
          <Text aria-hidden id={hintId} style={styles.unseen}>
            {allLabels.keyboardHint}
          </Text>
        )}
        <Announcement words={changeWords} />
      </View>
    </Entrance>
  )
}

function pickAddPress(
  onAdd: ((from: Date) => void) | undefined,
  disabled: boolean,
) {
  if (disabled) {
    return undefined
  }

  return onAdd
}

function pickBackMark(pointsLeft: boolean) {
  if (pointsLeft) {
    return <ChevronRightIcon width={16} />
  }

  return <ChevronLeftIcon width={16} />
}

function pickFirstDate(
  defaultDate: Date | undefined,
  now: Date | undefined,
  events: readonly CalendarEvent[],
): Date {
  const firstDate = defaultDate ?? now ?? events[0]?.from

  if (firstDate != null) {
    return readTimeOnDay(firstDate, 0)
  }

  return readTimeOnDay(new Date(), 0)
}

// From January 31 it goes to the last day of February, not into March.
function shiftMonthKeepingDay(date: Date, direction: 1 | -1): Date {
  const year = date.getFullYear()
  const month = date.getMonth() + direction
  const lastDate = new Date(year, month + 1, 0).getDate()

  return new Date(year, month, Math.min(date.getDate(), lastDate))
}

function listWeeksOfMonth(date: Date, weekStart: WeekStart) {
  return listMonthWeeks(date, true, weekStart).map(function readDays(week) {
    return week.map(function readDay(cell) {
      return cell.day
    })
  })
}

// Counts days, so a later page has a higher key and comes in from the end.
// Two events side by side must still have room for a short word each.
function countDaysWithRoom(width: number): number {
  if (width < LEAST_WIDTH_FOR_THREE_DAYS) {
    return 2
  }

  return 3
}

function readPageKey(
  view: EventCalendarView,
  firstShownDay: Date,
  date: Date,
): number {
  if (view == 'month') {
    return date.getFullYear() * 12 + date.getMonth()
  }

  return firstShownDay.getTime()
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      minHeight: 560,
    },
    inside: {
      flex: 1,
      gap: 12,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    title: {
      flex: 1,
      minWidth: 0,
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.4,
    },
    narrowTitle: {
      fontSize: 18,
    },
    buttons: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    wideTabs: {
      alignSelf: 'stretch',
    },
    wideTab: {
      flex: 1,
    },
    unseen: {
      display: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
