import {
  type AccessibilityRole,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { TOUCH_SIDE } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { WeekStart } from '../design/language'
import { useLocale } from '../design/locale'
import { Text } from '../words-and-labels/text'
import { RepeatMark } from './repeat-picker-mark'
import { listRepeatWeeks, type RepeatRule } from './repeat-picker-rules'
import { writeWeekDay, writeWeekStart } from './repeat-picker-words'
import { listDaysFrom, type WeekDay } from './weekly-hours-rules'

interface RepeatWeeksProps {
  rule: RepeatRule
  startDate: Date
  weekStartsOn: WeekStart
  // "On", in front of the weekdays that can be chosen.
  label: string
  disabled: boolean
  onDayPress: (weekday: WeekDay) => void
}

interface DayButtonProps {
  weekday: WeekDay
  isChosen: boolean
  disabled: boolean
  onPress: () => void
}

// The weekdays, and below them the next weeks. Every day that repeats is a dot
// under its weekday, so a pressed day fills its own column.
export function RepeatWeeks({
  rule,
  startDate,
  weekStartsOn,
  label,
  disabled,
  onDayPress,
}: RepeatWeeksProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const weekdays = listDaysFrom(weekStartsOn)
  const weeks = listRepeatWeeks({ rule, startDate }, weekStartsOn, SHOWN_WEEKS)

  function showWeekday(weekday: WeekDay) {
    if (rule.unit != 'week') {
      return (
        <View key={weekday} aria-hidden={true} style={styles.column}>
          <Text maxFontSizeMultiplier={MOST_GROWTH} style={styles.letter}>
            {writeWeekDay(weekday, locale, 'narrow')}
          </Text>
        </View>
      )
    }

    function handlePress() {
      onDayPress(weekday)
    }

    return (
      <DayButton
        key={weekday}
        disabled={disabled}
        isChosen={rule.weekdays.includes(weekday)}
        weekday={weekday}
        onPress={handlePress}
      />
    )
  }

  return (
    <View style={disabled && styles.disabled}>
      <View
        accessibilityLabel={label}
        role="group"
        style={[styles.row, styles.weekdays]}
      >
        <View style={styles.side}>
          {rule.unit == 'week' && (
            <Text numberOfLines={1} style={styles.label}>
              {label}
            </Text>
          )}
        </View>

        {weekdays.map(showWeekday)}
      </View>

      <View aria-hidden={true} importantForAccessibility="no-hide-descendants">
        {[...weeks.entries()].map(function showWeek([place, week]) {
          return (
            <View key={place} style={styles.row}>
              <Text
                maxFontSizeMultiplier={MOST_GROWTH}
                numberOfLines={1}
                style={[styles.side, styles.weekStart]}
              >
                {writeWeekStart(week.firstDay, locale)}
              </Text>

              {[...week.days.entries()].map(function showDay([column, day]) {
                return (
                  <View key={column} style={[styles.column, styles.day]}>
                    {day.state != 'outside' && <View style={styles.freeDot} />}

                    <RepeatMark
                      isOn={day.state == 'repeats'}
                      style={styles.dot}
                      wait={place * WAIT_PER_WEEK}
                    />
                  </View>
                )
              })}
            </View>
          )
        })}
      </View>
    </View>
  )
}

function DayButton({ weekday, isChosen, disabled, onPress }: DayButtonProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()

  return (
    <Pressable
      accessibilityLabel={writeWeekDay(weekday, locale, 'long')}
      accessibilityRole={pickButtonRole()}
      {...describeState(disabled, isChosen)}
      aria-pressed={isChosen}
      disabled={disabled}
      style={styles.column}
      onPress={onPress}
    >
      {function drawPlate({ pressed }) {
        return (
          <View style={[styles.plate, pressed && styles.pressedPlate]}>
            <RepeatMark isOn={isChosen} style={styles.fill} />

            <Text
              maxFontSizeMultiplier={MOST_GROWTH}
              style={[styles.dayName, isChosen && styles.chosenDayName]}
            >
              {writeWeekDay(weekday, locale, 'narrow')}
            </Text>
          </View>
        )
      }}
    </Pressable>
  )
}

// Browsers don't know a toggle button. There it is a button that is pressed.
function pickButtonRole(): AccessibilityRole {
  if (Platform.OS == 'web') {
    return 'button'
  }

  return 'togglebutton'
}

// And "selected" isn't allowed for a button there.
function describeState(disabled: boolean, isChosen: boolean) {
  if (Platform.OS == 'web') {
    return { 'aria-disabled': disabled }
  }

  return { 'aria-disabled': disabled, 'aria-selected': isChosen }
}

// Room for a date such as "Sep 26" beside the days, and for the words in front
// of the other lines.
export const SIDE_WIDTH = 52
const SHOWN_WEEKS = 5
const WAIT_PER_WEEK = 30
const DAY_HEIGHT = 22
const DOT_SIDE = 12
const FREE_DOT_SIDE = 4
// The columns are narrow, so larger text on a phone stops growing here.
const MOST_GROWTH = 1.3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    weekdays: {
      minHeight: TOUCH_SIDE,
    },
    side: {
      width: SIDE_WIDTH,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    weekStart: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      fontVariant: ['tabular-nums'],
    },
    column: {
      flexBasis: 0,
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: TOUCH_SIDE,
    },
    letter: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    plate: {
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      maxWidth: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.radiusMedium,
    },
    pressedPlate: {
      backgroundColor: design.secondary,
    },
    fill: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusMedium,
      backgroundColor: design.primary,
    },
    dayName: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    chosenDayName: {
      color: design.primaryForeground,
    },
    day: {
      minHeight: DAY_HEIGHT,
    },
    freeDot: {
      width: FREE_DOT_SIDE,
      height: FREE_DOT_SIDE,
      borderRadius: Math.min(design.radiusMedium, FREE_DOT_SIDE / 2),
      backgroundColor: design.switchTrack,
    },
    dot: {
      position: 'absolute',
      width: DOT_SIDE,
      height: DOT_SIDE,
      borderRadius: Math.min(design.radiusMedium, DOT_SIDE / 2),
      backgroundColor: design.chosenControl,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
