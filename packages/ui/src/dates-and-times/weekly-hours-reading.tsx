import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import type { TimeFormat } from './time-picker-words'
import { WeeklyHoursRibbon } from './weekly-hours-ribbon'
import {
  readDayHours,
  readOpenStatus,
  sortHours,
  type WeekDay,
  type WeekHours,
  type WeekMoment,
} from './weekly-hours-rules'
import {
  type WeeklyHoursWords,
  writeDayName,
  writeHours,
  writeStatus,
} from './weekly-hours-words'

interface WeeklyHoursReadingProps {
  weekHours: WeekHours
  days: readonly WeekDay[]
  // Null until the visitor of a page that was built ahead of time is there.
  now: WeekMoment | null
  format: TimeFormat
  words: WeeklyHoursWords
}

interface OpenLineProps {
  weekHours: WeekHours
  now: WeekMoment
  format: TimeFormat
  words: WeeklyHoursWords
}

// The same week for a customer: open until when, and every day to read.
export function WeeklyHoursReading({
  weekHours,
  days,
  now,
  format,
  words,
}: WeeklyHoursReadingProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.reading}>
      <View style={styles.statusPlace}>
        {now != null && (
          <OpenLine
            format={format}
            now={now}
            weekHours={weekHours}
            words={words}
          />
        )}
      </View>

      <View role="list">
        {days.map(function showDay(day) {
          const isToday = now?.day == day
          const dayHours = sortHours(readDayHours(weekHours, day))
          let minuteNow: number | null = null

          if (isToday) {
            minuteNow = now.minute
          }

          return (
            <View key={day} role="listitem" style={styles.day}>
              <View style={styles.line}>
                <Text
                  numberOfLines={1}
                  style={[styles.dayName, isToday && styles.today]}
                >
                  {writeDayName(day, format.locale)}
                </Text>

                <View style={styles.hours}>
                  {dayHours.length == 0 && (
                    <Text style={styles.closed}>{words.closed}</Text>
                  )}

                  {dayHours.map(function showHours(hours) {
                    return (
                      <Text
                        key={`${hours.opens}-${hours.closes}`}
                        style={[styles.hoursWords, isToday && styles.today]}
                      >
                        {writeHours(hours, format, words)}
                      </Text>
                    )
                  })}
                </View>
              </View>

              <WeeklyHoursRibbon
                day={day}
                minuteNow={minuteNow}
                weekHours={weekHours}
              />
            </View>
          )
        })}
      </View>
    </View>
  )
}

function OpenLine({ weekHours, now, format, words }: OpenLineProps) {
  const styles = useStyles(createStyles)
  const status = readOpenStatus(weekHours, now)
  const isOpen = status.kind == 'open' || status.kind == 'always-open'

  return (
    <>
      <View style={[styles.sign, isOpen && styles.openSign]} />
      <Text style={styles.status}>{writeStatus(status, format, words)}</Text>
    </>
  )
}

const SIGN_SIDE = 10
const STATUS_HEIGHT = 28

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    reading: {
      gap: design.actionGap,
    },
    statusPlace: {
      minHeight: STATUS_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    sign: {
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: SIGN_SIDE / 2,
    },
    openSign: {
      borderColor: design.chosenControl,
      backgroundColor: design.chosenControl,
    },
    status: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    day: {
      paddingVertical: design.captionGap,
    },
    line: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.dialogGap,
    },
    dayName: {
      flexGrow: 1,
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.5,
    },
    hours: {
      alignItems: 'flex-end',
    },
    hoursWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: design.labelSize * 1.5,
    },
    closed: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.5,
    },
    today: {
      color: design.foreground,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
