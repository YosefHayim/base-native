import { type ComponentRef, useRef } from 'react'
import { View } from 'react-native'
import { useLocale } from '../design/locale'
import { Text } from '../words-and-labels/text'
import { CalendarCell, type CellKeyboard } from './calendar-cell'
import { useCalendarLooks } from './calendar-looks'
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
  const looks = useCalendarLooks()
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
          <View key={String(row[0])} style={looks.choiceRow}>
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
  const looks = useCalendarLooks()
  const cellRef = useRef<ComponentRef<typeof View>>(null)

  return (
    <CalendarCell
      cellRef={cellRef}
      isChosen={isShown}
      isDisabled={isDisabled}
      keyboard={keyboard}
      label={spokenLabel}
      style={[
        looks.choice,
        isShown && looks.shownChoice,
        isDisabled && looks.disabledChoice,
      ]}
      onPress={onPress}
    >
      <Text
        numberOfLines={1}
        style={[
          looks.choiceLabel,
          isDisabled && looks.disabledChoiceLabel,
          isShown && looks.shownChoiceLabel,
        ]}
      >
        {label}
      </Text>
      {isToday && (
        <View
          style={[looks.choiceTodayMark, isShown && looks.shownChoiceTodayMark]}
        />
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
