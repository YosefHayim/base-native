import { type ComponentRef, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { ChevronUpIcon } from '../icons/single/chevron-up-glyph'
import { Text } from '../words-and-labels/text'
import type { CellKeyboard } from './calendar-cell'
import type { CalendarSpan } from './calendar-days'
import { CalendarPageStack } from './calendar-page-stack'
import {
  type CalendarLimits,
  type CalendarPage,
  canTurnPage,
  isPeriodAllowed,
  isPeriodSame,
  keepInsideLimits,
  movePeriod,
  type PageStep,
  pickTabStop,
  readArrowKeyStep,
  turnPage,
} from './calendar-periods'
import { writePageTitle } from './calendar-words'
import { GRID_HEIGHT, MonthPickerGrid } from './month-picker-grid'
import { countMonths, readFirstDay } from './month-picker-rules'
import {
  type MonthPickerMode,
  type MonthPickerWords,
  writeChosenMonths,
} from './month-picker-words'

export interface MonthPickerPagesProps {
  mode: MonthPickerMode
  chosenDate: Date | null
  span: CalendarSpan | null
  defaultMonth: Date | undefined
  mostMonths: number | undefined
  limits: CalendarLimits
  words: MonthPickerWords
  onChoose: (date: Date) => void
}

interface GridFocus {
  date: Date | null
  isWanted: boolean
}

interface TurnButtonProps {
  label: string
  step: PageStep
  isDisabled: boolean
  onTurn: (step: PageStep) => void
}

const noFocus: GridFocus = { date: null, isWanted: false }
const LONG_AGO = new Date(2009, 11, 1)
const USUAL_WIDTH = 288

export function MonthPickerPages({
  mode,
  chosenDate,
  span,
  defaultMonth,
  mostMonths,
  limits,
  words,
  onChoose,
}: MonthPickerPagesProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const locale = useLocale()
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const isInBuiltPage = useIsInBuiltPage()
  const titleRef = useRef<ComponentRef<typeof View>>(null)
  const [width, setWidth] = useState(USUAL_WIDTH)
  const [turnedPage, setTurnedPage] = useState<CalendarPage | null>(null)
  const [gridFocus, setGridFocus] = useState(noFocus)

  // A website is built on one day and read on another. So a built page marks no
  // month as this one, and stays unseen where only today says which year it is.
  let today = LONG_AGO

  if (isInBuiltPage == false) {
    today = new Date()
  }

  const knownDate = chosenDate ?? span?.from ?? defaultMonth
  const isYearUnknown = isInBuiltPage && knownDate == null && turnedPage == null
  const openingDate = knownDate ?? keepInsideLimits(today, limits)
  const page = turnedPage ?? createOpeningPage(mode, openingDate)
  const title = writePageTitle(page, locale)
  const isInYears = page.view == 'years'
  let previousLabel = words.previousYear
  let nextLabel = words.nextYear

  if (isInYears) {
    previousLabel = words.previousYears
    nextLabel = words.nextYears
  }

  const tabStop = pickTabStop({
    page,
    candidates: [gridFocus.date, chosenDate, span?.from ?? null, today],
    limits,
  })

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function turn(step: PageStep) {
    vibrate('tick')
    setGridFocus(noFocus)
    setTurnedPage(turnPage(page, step))
  }

  function changeView() {
    setGridFocus(noFocus)

    if (isInYears) {
      setTurnedPage({ view: 'months', month: page.month })
      return
    }

    setTurnedPage({ view: 'years', month: page.month })
  }

  function choose(date: Date) {
    vibrate('tick')
    setGridFocus({ date, isWanted: true })

    if (isInYears && mode != 'year') {
      setTurnedPage({ view: 'months', month: date })
      return
    }

    setTurnedPage({ view: page.view, month: readFirstDay(date) })
    onChoose(date)
  }

  function closeYears(event: KeyDownEvent) {
    if (event.nativeEvent.key != 'Escape' || mode == 'year' || !isInYears) {
      return
    }

    // A panel around it stays open.
    event.stopPropagation()
    changeView()
    titleRef.current?.focus()
  }

  function createKeyboard(date: Date): CellKeyboard {
    const isTabStop = tabStop != null && isPeriodSame(page.view, date, tabStop)

    return {
      isTabStop,
      shouldFocus: isTabStop && gridFocus.isWanted,
      onArrowKey: function moveFromHere(event) {
        const step = readArrowKeyStep({
          key: event.nativeEvent.key,
          view: page.view,
          isRightToLeft,
        })

        if (step == 0) {
          return
        }

        event.preventDefault()

        const nextDate = movePeriod(page.view, date, step)

        if (isPeriodAllowed(page.view, nextDate, limits)) {
          setGridFocus({ date: nextDate, isWanted: true })
          setTurnedPage({ view: page.view, month: readFirstDay(nextDate) })
        }
      },
      onFocusTaken: function rememberFocus() {
        setGridFocus({ date, isWanted: false })
      },
    }
  }

  function showPage(shownPage: CalendarPage, isShown: boolean) {
    let createPageKeyboard = createKeyboard

    if (isShown == false) {
      createPageKeyboard = createLeavingKeyboard
    }

    return (
      <MonthPickerGrid
        chosenDate={chosenDate}
        createKeyboard={createPageKeyboard}
        limits={limits}
        mostMonths={mostMonths}
        page={shownPage}
        span={span}
        today={today}
        onChoose={choose}
      />
    )
  }

  function hintAtTitle() {
    if (isInYears) {
      return words.backToMonths
    }

    return words.chooseYear
  }

  return (
    <View
      onKeyDown={closeYears}
      onLayout={measureWidth}
      style={[styles.room, isYearUnknown && styles.unseen]}
    >
      <View style={styles.header}>
        <TurnButton
          isDisabled={canTurnPage({ page, step: -1, limits }) == false}
          label={previousLabel}
          step={-1}
          onTurn={turn}
        />

        {mode == 'year' && (
          <Text accessibilityRole="header" style={styles.titleWords}>
            {title}
          </Text>
        )}

        {mode != 'year' && (
          <Pressable
            accessibilityLabel={`${title}, ${hintAtTitle()}`}
            accessibilityRole="button"
            aria-expanded={isInYears}
            onPress={changeView}
            ref={titleRef}
            style={pickTitleLook}
          >
            <Text style={styles.titleWords}>{title}</Text>
            {isInYears && (
              <ChevronUpIcon color={design.mutedForeground} width={14} />
            )}
            {isInYears == false && (
              <ChevronDownIcon color={design.mutedForeground} width={14} />
            )}
          </Pressable>
        )}

        <TurnButton
          isDisabled={canTurnPage({ page, step: 1, limits }) == false}
          label={nextLabel}
          step={1}
          onTurn={turn}
        />
      </View>

      <CalendarPageStack
        height={GRID_HEIGHT}
        page={page}
        showPage={showPage}
        width={width}
      />

      {mode == 'range' && <SpanLine span={span} words={words} />}
      <Announcement words={title} />
    </View>
  )

  function pickTitleLook({ pressed }: { pressed: boolean }) {
    return [styles.title, pressed && styles.pressedTitle]
  }
}

// Says the span in words, with how many months it has.
function SpanLine({
  span,
  words,
}: {
  span: CalendarSpan | null
  words: MonthPickerWords
}) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  let line = words.chooseMonths
  let count = ''

  if (span?.from != null) {
    line = writeChosenMonths({ mode: 'range', ...span, locale })
    count = words.chooseLastMonth
  }

  if (span?.from != null && span.to != null) {
    count = words.monthCount(countMonths({ from: span.from, to: span.to }))
  }

  return (
    <View accessibilityLiveRegion="polite" style={styles.spanLine}>
      <Text style={[styles.span, span?.from == null && styles.quietSpan]}>
        {line}
      </Text>
      <Text style={styles.count}>{count}</Text>
    </View>
  )
}

function TurnButton({ label, step, isDisabled, onTurn }: TurnButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  // Later months lie at the end side, which is the left from right to left.
  const pointsLeft = (step == -1) != useRightToLeft()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      onPress={function turn() {
        onTurn(step)
      }}
      style={[styles.turnButton, isDisabled && styles.disabledTurnButton]}
    >
      {pointsLeft && <ChevronLeftIcon color={design.foreground} width={16} />}
      {pointsLeft == false && (
        <ChevronRightIcon color={design.foreground} width={16} />
      )}
    </Pressable>
  )
}

function createOpeningPage(mode: MonthPickerMode, date: Date): CalendarPage {
  if (mode == 'year') {
    return { view: 'years', month: readFirstDay(date) }
  }

  return { view: 'months', month: readFirstDay(date) }
}

// A page on its way out can't be reached with the keyboard.
function createLeavingKeyboard(): CellKeyboard {
  function ignore() {}

  return {
    isTabStop: false,
    shouldFocus: false,
    onArrowKey: ignore,
    onFocusTaken: ignore,
  }
}

const TOUCH_SIDE = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    room: {
      gap: design.captionGap,
    },
    unseen: {
      opacity: 0,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
    },
    pressedTitle: {
      backgroundColor: design.accent,
    },
    titleWords: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    turnButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    disabledTurnButton: {
      opacity: 0.3,
    },
    spanLine: {
      minHeight: 40,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: design.actionGap,
      marginTop: design.captionGap,
      paddingTop: design.actionGap,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    span: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    quietSpan: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    count: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
