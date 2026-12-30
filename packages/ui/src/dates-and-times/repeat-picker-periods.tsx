import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Text } from '../words-and-labels/text'
import { MONTHS_IN_YEAR } from './calendar-periods'
import { writeShortMonth, writeYear } from './calendar-words'
import { RepeatMark } from './repeat-picker-mark'
import {
  listRepeatPeriods,
  type RepeatPeriod,
  type RepeatRule,
} from './repeat-picker-rules'
import { writeDate } from './repeat-picker-words'

interface RepeatPeriodsProps {
  rule: RepeatRule
  startDate: Date
  disabled: boolean
}

// The next months, or the next years, each with the day that repeats. A month
// that is too short for it shows a dash.
export function RepeatPeriods({
  rule,
  startDate,
  disabled,
}: RepeatPeriodsProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const periods = listShownPeriods(rule, startDate)

  function writeName({ month }: RepeatPeriod) {
    if (rule.unit == 'year') {
      return writeYear(month, locale)
    }

    return writeShortMonth(month, locale)
  }

  function showPeriod(period: RepeatPeriod) {
    const { day, id, state } = period
    const place = periods.indexOf(period)

    return (
      <View
        key={id}
        style={[styles.period, state == 'skipped' && styles.skippedPeriod]}
      >
        <RepeatMark
          isOn={state == 'repeats'}
          style={styles.fill}
          wait={place * WAIT_PER_PERIOD}
        />

        <Text
          maxFontSizeMultiplier={MOST_GROWTH}
          numberOfLines={1}
          style={[styles.name, state == 'outside' && styles.outside]}
        >
          {writeName(period)}
        </Text>

        <Text maxFontSizeMultiplier={MOST_GROWTH} style={styles.date}>
          {state == 'skipped' && '–'}
          {day != null && writeDate(day.getDate(), locale)}
        </Text>
      </View>
    )
  }

  return (
    <View
      aria-hidden={true}
      importantForAccessibility="no-hide-descendants"
      style={[styles.rows, disabled && styles.disabled]}
    >
      <View style={styles.row}>
        {periods.slice(0, PERIODS_IN_ROW).map(showPeriod)}
      </View>

      {periods.length > PERIODS_IN_ROW && (
        <View style={styles.row}>
          {periods.slice(PERIODS_IN_ROW).map(showPeriod)}
        </View>
      )}
    </View>
  )
}

function listShownPeriods(rule: RepeatRule, startDate: Date) {
  if (rule.unit == 'year') {
    return listRepeatPeriods({ rule, startDate }, PERIODS_IN_ROW)
  }

  return listRepeatPeriods({ rule, startDate }, MONTHS_IN_YEAR)
}

// Two rows of months, or one row of years.
const PERIODS_IN_ROW = 6
const PERIOD_HEIGHT = 48
const WAIT_PER_PERIOD = 15
const GAP = 4
// Six stand in a row, so larger text on a phone stops growing here.
const MOST_GROWTH = 1.2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    rows: {
      gap: GAP,
    },
    row: {
      flexDirection: 'row',
      gap: GAP,
    },
    period: {
      flexBasis: 0,
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: PERIOD_HEIGHT,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusMedium,
    },
    skippedPeriod: {
      borderStyle: 'dashed',
      borderColor: design.emptyControl,
    },
    fill: {
      position: 'absolute',
      top: -1,
      bottom: -1,
      start: -1,
      end: -1,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    name: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 3,
    },
    date: {
      minHeight: design.labelSize * 1.4,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
      lineHeight: design.labelSize * 1.4,
    },
    outside: {
      opacity: design.disabledOpacity,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
