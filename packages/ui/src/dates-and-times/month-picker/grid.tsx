import { useState } from 'react'
import { View } from 'react-native'
import { useLocale } from '../design/locale'
import { Text } from '../words-and-labels/text'
import { CalendarCell, type CellKeyboard } from './calendar-cell'
import type { CalendarSpan } from './calendar-days'
import {
  type CalendarLimits,
  type CalendarPage,
  CHOICES_IN_ROW,
  isPeriodAllowed,
  isPeriodSame,
  listPageDates,
  writePeriodKey,
} from './calendar-periods'
import { writeMonthAndYear, writeShortMonth, writeYear } from './calendar-words'
import { useMonthPickerLooks } from './month-picker-looks'
import {
  isHalfChosen,
  isInReach,
  readPointedSpan,
  readSpanPlace,
  type SpanPlace,
} from './month-picker-rules'

export const CHOICE_HEIGHT = 48
export const GRID_HEIGHT = CHOICE_HEIGHT * 4

interface MonthPickerGridProps {
  page: CalendarPage
  // The month or year that is chosen. In a span nothing stands alone.
  chosenDate: Date | null
  span: CalendarSpan | null
  mostMonths: number | undefined
  today: Date
  limits: CalendarLimits
  createKeyboard: (date: Date) => CellKeyboard
  onChoose: (date: Date) => void
}

interface MonthBandProps {
  place: SpanPlace
  column: number
  // Nobody has pressed the last month yet, this is only where it would end.
  isPointed: boolean
}

const noSpan: CalendarSpan = { from: null, to: null }

// The twelve months of a year, or twelve years, in three columns.
export function MonthPickerGrid({
  page,
  chosenDate,
  span,
  mostMonths,
  today,
  limits,
  createKeyboard,
  onChoose,
}: MonthPickerGridProps) {
  const styles = useMonthPickerLooks()
  const locale = useLocale()
  const [pointedMonth, setPointedMonth] = useState<Date | null>(null)
  const { view } = page

  // Years only lead to their months here, so a span is seen among months.
  const isSpanShown = view == 'months' && span != null
  const shownSpan = readPointedSpan({ span: span ?? noSpan, pointedMonth })

  function showChoice(date: Date, place: number) {
    const key = writePeriodKey(view, date)
    const column = place % CHOICES_IN_ROW
    let label = writeYear(date, locale)
    let spokenLabel = label
    let spanPlace: SpanPlace = 'outside'
    let isReached = true

    if (view == 'months') {
      label = writeShortMonth(date, locale)
      spokenLabel = writeMonthAndYear(date, locale)
    }

    if (isSpanShown) {
      spanPlace = readSpanPlace(date, shownSpan)
      isReached = isInReach({ month: date, span: span ?? noSpan, mostMonths })
    }

    const isDisabled =
      isPeriodAllowed(view, date, limits) == false || isReached == false

    const isEdge = spanPlace != 'outside' && spanPlace != 'middle'
    const isPressedEdge =
      isEdge &&
      (span?.to != null ||
        (span?.from != null && isPeriodSame(view, date, span.from)))
    const isPointedEdge = isEdge && isPressedEdge == false
    const isChosen =
      isPressedEdge ||
      (chosenDate != null && isPeriodSame(view, date, chosenDate))

    function pointHere() {
      if (isDisabled == false) {
        setPointedMonth(date)
      }
    }

    function pointAway() {
      setPointedMonth(null)
    }

    return (
      <View
        key={key}
        onBlur={pointAway}
        onFocus={pointHere}
        onPointerEnter={pointHere}
        onPointerLeave={pointAway}
        style={styles.choicePlace}
      >
        {isSpanShown && (
          <MonthBand
            column={column}
            isPointed={isHalfChosen(span)}
            place={spanPlace}
          />
        )}

        <CalendarCell
          isChosen={isChosen || spanPlace == 'middle'}
          isDisabled={isDisabled}
          keyboard={createKeyboard(date)}
          label={spokenLabel}
          onPress={function choose() {
            onChoose(date)
          }}
          style={[
            styles.choice,
            isPointedEdge && styles.pointedChoice,
            isChosen && styles.chosenChoice,
            isDisabled && styles.disabledChoice,
          ]}
        >
          <Text
            numberOfLines={1}
            style={[styles.choiceLabel, isChosen && styles.chosenLabel]}
          >
            {label}
          </Text>
          {isPeriodSame(view, date, today) && (
            <View
              style={[styles.todayMark, isChosen && styles.chosenTodayMark]}
            />
          )}
        </CalendarCell>
      </View>
    )
  }

  return <View style={styles.grid}>{listPageDates(page).map(showChoice)}</View>
}

// One quiet band runs through the span. It starts and ends in the middle of its
// first and last month, and is round where a row ends.
function MonthBand({ place, column, isPointed }: MonthBandProps) {
  const styles = useMonthPickerLooks()

  if (place == 'outside' || place == 'alone') {
    return null
  }

  return (
    <View
      style={[
        styles.band,
        isPointed && styles.pointedBand,
        place == 'start' && styles.bandFromMiddle,
        place == 'end' && styles.bandToMiddle,
        column == 0 && styles.bandStartsRow,
        column == CHOICES_IN_ROW - 1 && styles.bandEndsRow,
      ]}
    />
  )
}
