import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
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
  const looks = useLooks(describeLooks)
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
        style={looks.place}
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
            looks.choice,
            isPointedEdge && looks.pointedChoice,
            isChosen && looks.chosenChoice,
            isDisabled && looks.disabledChoice,
          ]}
        >
          <Text
            numberOfLines={1}
            style={[looks.label, isChosen && looks.chosenLabel]}
          >
            {label}
          </Text>
          {isPeriodSame(view, date, today) && (
            <View style={[looks.today, isChosen && looks.chosenToday]} />
          )}
        </CalendarCell>
      </View>
    )
  }

  return <View style={looks.grid}>{listPageDates(page).map(showChoice)}</View>
}

// One quiet band runs through the span. It starts and ends in the middle of its
// first and last month, and is round where a row ends.
function MonthBand({ place, column, isPointed }: MonthBandProps) {
  const looks = useLooks(describeLooks)

  if (place == 'outside' || place == 'alone') {
    return null
  }

  return (
    <View
      style={[
        looks.band,
        isPointed && looks.pointedBand,
        place == 'start' && looks.bandFromMiddle,
        place == 'end' && looks.bandToMiddle,
        column == 0 && looks.bandStartsRow,
        column == CHOICES_IN_ROW - 1 && looks.bandEndsRow,
      ]}
    />
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    place: {
      width: '33.333%',
      height: CHOICE_HEIGHT,
      paddingVertical: 2,
    },
    band: {
      position: 'absolute',
      top: 2,
      bottom: 2,
      start: 0,
      end: 0,
      backgroundColor: design.secondary,
    },
    pointedBand: {
      opacity: 0.6,
    },
    bandFromMiddle: {
      start: '50%',
    },
    bandToMiddle: {
      end: '50%',
    },
    bandStartsRow: {
      borderTopStartRadius: design.radiusLarge,
      borderBottomStartRadius: design.radiusLarge,
    },
    bandEndsRow: {
      borderTopEndRadius: design.radiusLarge,
      borderBottomEndRadius: design.radiusLarge,
    },
    choice: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    pointedChoice: {
      backgroundColor: design.secondaryPressed,
    },
    chosenChoice: {
      backgroundColor: design.primary,
    },
    disabledChoice: {
      opacity: 0.4,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    chosenLabel: {
      color: design.primaryForeground,
    },
    today: {
      position: 'absolute',
      bottom: 6,
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: design.primaryInk,
    },
    chosenToday: {
      backgroundColor: design.primaryForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
