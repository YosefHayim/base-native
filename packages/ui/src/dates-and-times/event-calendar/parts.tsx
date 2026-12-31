import { type ReactNode, useLayoutEffect, useRef } from 'react'
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import type { EventTools } from './event-calendar-handle'
import { DayNumber } from './event-calendar-hours'
import { listEventsOfDay } from './event-calendar-places'
import { type CalendarEvent, countDaysBetween } from './event-calendar-times'

interface EventCalendarPageProps {
  pageKey: number
  view: string
  isRightToLeft: boolean
  children: ReactNode
}

const PAGE_SHIFT = 28

// A later page comes in from the end, an earlier one from the start.
export function EventCalendarPage({
  pageKey,
  view,
  isRightToLeft,
  children,
}: EventCalendarPageProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const shift = useAnimatedValue(0)
  const opacity = useAnimatedValue(1)
  const lastPage = useRef({ pageKey, view })

  useLayoutEffect(
    function turnPage() {
      const before = lastPage.current

      lastPage.current = { pageKey, view }

      if (before.pageKey == pageKey || timeScale == 0) {
        return
      }

      let startShift = PAGE_SHIFT

      if (pageKey < before.pageKey) {
        startShift = -PAGE_SHIFT
      }

      if (isRightToLeft) {
        startShift = -startShift
      }

      // Another view only fades, because it is the same time drawn differently.
      if (before.view != view) {
        startShift = 0
      }

      shift.setValue(startShift)
      opacity.setValue(0)

      Animated.parallel([
        Animated.timing(shift, {
          toValue: 0,
          duration: 260 * timeScale,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: canUseNativeDriver(),
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180 * timeScale,
          useNativeDriver: canUseNativeDriver(),
        }),
      ]).start()
    },
    [pageKey, view, isRightToLeft, timeScale, shift, opacity],
  )

  return (
    <Animated.View
      style={[styles.page, { opacity, transform: [{ translateX: shift }] }]}
    >
      {children}
    </Animated.View>
  )
}

interface EventDayStripProps {
  weekDays: readonly Date[]
  shownDays: readonly Date[]
  date: Date
  events: readonly CalendarEvent[]
  tools: EventTools
  onDayPress: (day: Date) => void
}

// The whole week stays in reach where only some of its days have room.
export function EventDayStrip({
  weekDays,
  shownDays,
  date,
  events,
  tools,
  onDayPress,
}: EventDayStripProps) {
  const styles = useStyles(createStyles)
  const { writer, words, now } = tools
  const shownColumns = shownDays.map(function readDay(day) {
    return day.getTime()
  })

  return (
    <View style={styles.strip}>
      {weekDays.map(function drawDay(day) {
        const eventCount = listEventsOfDay(events, day).length
        const isChosen = countDaysBetween(day, date) == 0
        const position = shownColumns.indexOf(day.getTime())
        const isFirst = position == 0
        const isLast = position == shownColumns.length - 1

        function pressDay() {
          onDayPress(day)
        }

        return (
          <Pressable
            accessibilityLabel={`${writer.longDay(day)}, ${words.events(eventCount)}`}
            accessibilityRole="button"
            aria-selected={isChosen}
            key={day.getTime()}
            onPress={pressDay}
            style={[
              styles.stripDay,
              position != -1 && styles.shownDay,
              isFirst && styles.firstShownDay,
              isLast && position != -1 && styles.lastShownDay,
            ]}
          >
            <Text aria-hidden style={styles.stripWeekday}>
              {writer.narrowWeekday(day)}
            </Text>
            <DayNumber day={day} now={now} />
            <View style={[styles.dot, eventCount == 0 && styles.noDot]} />
          </Pressable>
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    page: {
      flex: 1,
      minHeight: 0,
      gap: 8,
    },
    strip: {
      flexDirection: 'row',
    },
    stripDay: {
      flex: 1,
      minHeight: 58,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      paddingVertical: 5,
    },
    shownDay: {
      backgroundColor: design.secondary,
    },
    firstShownDay: {
      borderTopStartRadius: design.radiusLarge,
      borderBottomStartRadius: design.radiusLarge,
    },
    lastShownDay: {
      borderTopEndRadius: design.radiusLarge,
      borderBottomEndRadius: design.radiusLarge,
    },
    stripWeekday: {
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '500',
    },
    dot: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: design.switchTrack,
    },
    noDot: {
      backgroundColor: design.transparent,
    },
  })

  return styles
}

prepareStyles(createStyles)
