import { type ComponentRef, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Text } from '../words-and-labels/text'
import { CalendarCell, type CellKeyboard } from './calendar-cell'
import {
  type CalendarLimits,
  type CalendarPage,
  CHOICES_IN_ROW,
  isPeriodAllowed,
  listPageDates,
  writePeriodKey,
} from './calendar-periods'
import { writeMonthAndYear, writeShortMonth, writeYear } from './calendar-words'

interface CalendarMonthChoicesProps {
  page: CalendarPage
  height: number
  shownMonth: Date
  today: Date
  limits: CalendarLimits
  createKeyboard: (date: Date) => CellKeyboard
  onChoose: (month: Date) => void
}

interface MonthChoiceProps {
  label: string
  spokenLabel: string
  isShown: boolean
  isToday: boolean
  isDisabled: boolean
  keyboard: CellKeyboard
  onPress: () => void
}

// The twelve months of a year, or twelve years, in three columns.
export function CalendarMonthChoices({
  page,
  height,
  shownMonth,
  today,
  limits,
  createKeyboard,
  onChoose,
}: CalendarMonthChoicesProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const { view } = page
  const shownKey = writePeriodKey(view, shownMonth)
  const todayKey = writePeriodKey(view, today)
  const rows = groupIntoRows(listPageDates(page))

  function showChoice(month: Date) {
    const choiceKey = writePeriodKey(view, month)
    let label = writeYear(month, locale)
    let spokenLabel = label

    if (view == 'months') {
      label = writeShortMonth(month, locale)
      spokenLabel = writeMonthAndYear(month, locale)
    }

    function choose() {
      onChoose(month)
    }

    return (
      <MonthChoice
        isDisabled={isPeriodAllowed(view, month, limits) == false}
        isShown={choiceKey == shownKey}
        isToday={choiceKey == todayKey}
        key={choiceKey}
        keyboard={createKeyboard(month)}
        label={label}
        spokenLabel={spokenLabel}
        onPress={choose}
      />
    )
  }

  return (
    <View style={{ height }}>
      {rows.map(function showRow(row) {
        return (
          <View key={String(row[0])} style={styles.row}>
            {row.map(showChoice)}
          </View>
        )
      })}
    </View>
  )
}

function MonthChoice({
  label,
  spokenLabel,
  isShown,
  isToday,
  isDisabled,
  keyboard,
  onPress,
}: MonthChoiceProps) {
  const styles = useStyles(createStyles)
  const cellRef = useRef<ComponentRef<typeof View>>(null)

  return (
    <CalendarCell
      cellRef={cellRef}
      isChosen={isShown}
      isDisabled={isDisabled}
      keyboard={keyboard}
      label={spokenLabel}
      style={[
        styles.choice,
        isShown && styles.shownChoice,
        isDisabled && styles.disabledChoice,
      ]}
      onPress={onPress}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          isDisabled && styles.disabledLabel,
          isShown && styles.shownLabel,
        ]}
      >
        {label}
      </Text>
      {isToday && (
        <View style={[styles.todayMark, isShown && styles.shownTodayMark]} />
      )}
    </CalendarCell>
  )
}

function groupIntoRows(dates: readonly Date[]): readonly (readonly Date[])[] {
  const rows: (readonly Date[])[] = []
  let restingDates = dates

  while (restingDates.length > 0) {
    rows.push(restingDates.slice(0, CHOICES_IN_ROW))
    restingDates = restingDates.slice(CHOICES_IN_ROW)
  }

  return rows
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      alignItems: 'center',
      flex: 1,
      flexDirection: 'row',
      gap: design.captionGap,
    },
    choice: {
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      flex: 1,
      height: design.controlHeight,
      justifyContent: 'center',
    },
    shownChoice: {
      backgroundColor: design.primary,
    },
    disabledChoice: {
      opacity: design.disabledOpacity,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    disabledLabel: {
      color: design.mutedForeground,
    },
    shownLabel: {
      color: design.primaryForeground,
    },
    todayMark: {
      backgroundColor: design.primaryInk,
      borderRadius: 2,
      bottom: 5,
      height: 4,
      position: 'absolute',
      width: 4,
    },
    shownTodayMark: {
      backgroundColor: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
