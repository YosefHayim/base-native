import { type ComponentRef, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLanguage,
  useLooks,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { useIsInBuiltPage } from '../hooks/use-is-in-built-page'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type CalendarButtonVariant,
  CalendarCaption,
  type CalendarCaptionLayout,
} from './calendar-caption'
import type { CellKeyboard } from './calendar-cell'
import {
  CalendarDay,
  type CalendarDayButtonProps,
  CalendarDayGrid,
  CalendarWeekdays,
  readDayGridSize,
} from './calendar-day-grid'
import {
  type CalendarMode,
  type CalendarSpan,
  listMonthWeeks,
  pickNextRange,
  readMonthStart,
  readOpeningMonth,
} from './calendar-days'
import { CalendarMonthChoices } from './calendar-month-choices'
import { CalendarPageStack } from './calendar-page-stack'
import {
  type CalendarLimits,
  type CalendarPage,
  type CalendarView,
  isPeriodAllowed,
  isPeriodSame,
  keepInsideLimits,
  movePeriod,
  type PageStep,
  pickTabStop,
  readArrowKeyStep,
  turnPage,
  writePageKey,
} from './calendar-periods'
import {
  type CalendarWords,
  englishCalendarWords,
  readPageWords,
  writePageTitle,
} from './calendar-words'

export {
  isSameCalendarDay,
  listMonthWeeks,
  pickNextRange,
  readCalendarDayFlags,
  readMonthStart,
  readOpeningMonth,
  shiftMonth,
} from './calendar-days'
export type { CalendarWords } from './calendar-words'

interface CalendarBaseProps {
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  defaultView?: CalendarView
  minDate?: Date
  maxDate?: Date
  showOutsideDays?: boolean
  captionLayout?: CalendarCaptionLayout
  buttonVariant?: CalendarButtonVariant
  showToday?: boolean
  words?: SomeWords<CalendarWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CalendarSingleProps extends CalendarBaseProps {
  mode?: 'single'
  value?: Date | null
  onValueChange?: (day: Date) => void
}

interface CalendarRangeProps extends CalendarBaseProps {
  mode: 'range'
  value?: CalendarSpan | null
  onValueChange?: (span: CalendarSpan) => void
}

type CalendarProps = CalendarSingleProps | CalendarRangeProps

interface CalendarRoomProps extends CalendarBaseProps {
  mode: CalendarMode
  selectedDay: Date | null
  selectedSpan: CalendarSpan | null
  onDayChoose: (day: Date) => void
  onTodayChoose: (today: Date) => void
}

interface CalendarPagesProps extends CalendarRoomProps {
  today: Date
  leastWeekCount: number
}

interface TodayButtonProps {
  label: string
  isDisabled: boolean
  onPress: () => void
}

// Where the arrow keys are, and whether that place still has to take the focus.
interface GridFocus {
  date: Date | null
  isWanted: boolean
}

const noFocus: GridFocus = { date: null, isWanted: false }

const noLimits: CalendarLimits = {}

const LONG_AGO = new Date(2009, 11, 1)
const MOST_WEEKS_IN_MONTH = 6

export function Calendar(props: CalendarProps) {
  let selectedDay: Date | null = null
  let selectedSpan: CalendarSpan | null = null

  if (props.mode == 'range') {
    selectedSpan = props.value ?? null
  } else {
    selectedDay = props.value ?? null
  }

  function chooseDay(day: Date) {
    if (props.mode == 'range') {
      props.onValueChange?.(pickNextRange(selectedSpan, day))
      return
    }

    props.onValueChange?.(day)
  }

  function chooseToday(today: Date) {
    if (props.mode == 'range') {
      props.onValueChange?.({ from: today, to: today })
      return
    }

    props.onValueChange?.(today)
  }

  return (
    <Entrance preset={props.entrance}>
      <CalendarRoom
        {...props}
        mode={props.mode ?? 'single'}
        selectedDay={selectedDay}
        selectedSpan={selectedSpan}
        onDayChoose={chooseDay}
        onTodayChoose={chooseToday}
      />
    </Entrance>
  )
}

// A website is built on one day and read on another. So a built page marks no
// day as today, and a month that only today would choose is an empty frame.
function CalendarRoom(props: CalendarRoomProps) {
  const isInBuiltPage = useIsInBuiltPage()

  const [startsAsFrame] = useState(function needsToday() {
    return (
      isInBuiltPage &&
      props.month == null &&
      props.defaultMonth == null &&
      props.selectedDay == null &&
      props.selectedSpan == null
    )
  })

  if (isInBuiltPage && startsAsFrame) {
    return <CalendarFrame {...props} />
  }

  let today = new Date()

  if (isInBuiltPage) {
    today = LONG_AGO
  }

  // The month may have fewer weeks than the frame, and keeps its room.
  let leastWeekCount = 0

  if (startsAsFrame) {
    leastWeekCount = MOST_WEEKS_IN_MONTH
  }

  return (
    <CalendarPages {...props} leastWeekCount={leastWeekCount} today={today} />
  )
}

// Everything of the calendar that doesn't need to know the month.
function CalendarFrame({
  captionLayout = 'label',
  buttonVariant = 'ghost',
  defaultView = 'days',
  showToday = false,
  words: passedWords,
  style,
}: CalendarRoomProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const allLabels = useWords('calendar', englishCalendarWords, passedWords)

  function waitForVisit() {}

  return (
    <View style={[looks.room, style]}>
      <CalendarCaption
        buttonVariant={buttonVariant}
        captionLayout={captionLayout}
        isMonthKnown={false}
        words={allLabels}
        limits={noLimits}
        page={{ view: defaultView, month: LONG_AGO }}
        titleRef={null}
        onTitlePress={waitForVisit}
        onTurn={waitForVisit}
      />

      {showToday && (
        <TodayButton
          isDisabled={false}
          label={allLabels.today}
          onPress={waitForVisit}
        />
      )}

      <View style={readDayGridSize(MOST_WEEKS_IN_MONTH, design)}>
        {defaultView == 'days' && <CalendarWeekdays />}
      </View>
    </View>
  )
}

// A caption above one room that holds the days, the months or the years.
function CalendarPages({
  today,
  leastWeekCount,
  mode,
  selectedDay,
  selectedSpan,
  month,
  defaultMonth,
  onMonthChange,
  defaultView = 'days',
  minDate,
  maxDate,
  showOutsideDays = true,
  captionLayout = 'label',
  buttonVariant = 'ghost',
  showToday = false,
  words: passedWords,
  style,
  onDayChoose,
  onTodayChoose,
}: CalendarPagesProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const titleRef = useRef<ComponentRef<typeof View>>(null)
  const { weekStartsOn } = useLanguage()
  const locale = useLocale()
  const vibrate = useVibration()
  const isInBuiltPage = useIsInBuiltPage()
  const limits = { minDate, maxDate }
  const isTodayAllowed = isPeriodAllowed('days', today, limits)
  const allLabels = useWords('calendar', englishCalendarWords, passedWords)

  const [currentMonth, changeMonth] = useOwnValue(
    month,
    function readFirstMonth() {
      if (defaultMonth != null) {
        return readMonthStart(defaultMonth)
      }

      const nearestDay = keepInsideLimits(today, limits)

      return readOpeningMonth(selectedDay, selectedSpan, nearestDay)
    },
    onMonthChange,
  )

  const daysMonth = readMonthStart(currentMonth)

  // Looking around in months and years leaves the month of the days alone.
  const [browsedPage, setBrowsedPage] = useState<CalendarPage | null>(
    function createBrowsedPage() {
      if (defaultView == 'days') {
        return null
      }

      return { view: defaultView, month: daysMonth }
    },
  )

  const [gridFocus, setGridFocus] = useState(noFocus)
  const [hasMoved, setHasMoved] = useState(false)

  const page: CalendarPage = browsedPage ?? { view: 'days', month: daysMonth }
  const title = writePageTitle(page, locale)
  const weeks = listMonthWeeks(daysMonth, showOutsideDays, weekStartsOn)
  const weekCount = Math.max(weeks.length, leastWeekCount)
  const gridSize = readDayGridSize(weekCount, design)
  let spokenPage = ''

  if (hasMoved) {
    spokenPage = `${readPageWords(page.view, allLabels).viewName}, ${title}`
  }

  let markedDate: Date | null = daysMonth

  if (page.view == 'days') {
    markedDate = selectedDay ?? selectedSpan?.from ?? null
  }

  const tabStop = pickTabStop({
    page,
    candidates: [gridFocus.date, markedDate, today],
    limits,
  })

  function openPage(nextPage: CalendarPage) {
    if (writePageKey(nextPage) == writePageKey(page)) {
      return
    }

    setHasMoved(true)

    if (nextPage.view != 'days') {
      setBrowsedPage(nextPage)
      return
    }

    setBrowsedPage(null)

    if (isPeriodSame('months', nextPage.month, daysMonth)) {
      return
    }

    changeMonth(nextPage.month)
  }

  function backToDays() {
    openPage({ view: 'days', month: daysMonth })
  }

  function handleTitlePress() {
    setGridFocus(noFocus)

    switch (page.view) {
      case 'days':
        openPage({ view: 'months', month: page.month })
        return

      case 'months':
        openPage({ view: 'years', month: page.month })
        return

      case 'years':
        backToDays()
    }
  }

  function handleTurn(step: PageStep) {
    vibrate('tick')
    setGridFocus(noFocus)
    openPage(turnPage(page, step))
  }

  function handleTodayPress() {
    vibrate('tick')
    setGridFocus(noFocus)
    openPage({ view: 'days', month: readMonthStart(today) })
    onTodayChoose(today)
  }

  function handleDayPress(day: Date) {
    vibrate('tick')
    setGridFocus({ date: day, isWanted: true })
    openPage({ view: 'days', month: readMonthStart(day) })
    onDayChoose(day)
  }

  function handleChoice(chosenMonth: Date) {
    vibrate('tick')
    setGridFocus({ date: null, isWanted: true })

    if (page.view == 'years') {
      openPage({ view: 'months', month: chosenMonth })
      return
    }

    openPage({ view: 'days', month: chosenMonth })
  }

  function closeOnEscape(event: KeyDownEvent) {
    if (event.nativeEvent.key != 'Escape' || page.view == 'days') {
      return
    }

    // A dialog around the calendar stays open.
    event.stopPropagation()
    setGridFocus(noFocus)
    backToDays()
    titleRef.current?.focus()
  }

  function createKeyboard(date: Date): CellKeyboard {
    const { view } = page
    const isTabStop = tabStop != null && isPeriodSame(view, date, tabStop)

    function handleArrowKey(event: KeyDownEvent) {
      const { key } = event.nativeEvent
      const step = readArrowKeyStep({ key, view, isRightToLeft })

      if (step == 0) {
        return
      }

      event.preventDefault()

      const nextDate = movePeriod(view, date, step)

      if (isPeriodAllowed(view, nextDate, limits) == false) {
        return
      }

      setGridFocus({ date: nextDate, isWanted: true })
      openPage({ view, month: readMonthStart(nextDate) })
    }

    function rememberFocus() {
      setGridFocus({ date, isWanted: false })
    }

    return {
      isTabStop,
      shouldFocus: isTabStop && gridFocus.isWanted,
      onArrowKey: handleArrowKey,
      onFocusTaken: rememberFocus,
    }
  }

  function showPage(shownPage: CalendarPage, isShown: boolean) {
    let createPageKeyboard = createKeyboard

    if (isShown == false) {
      createPageKeyboard = createLeavingKeyboard
    }

    if (shownPage.view != 'days') {
      return (
        <CalendarMonthChoices
          createKeyboard={createPageKeyboard}
          height={gridSize.height}
          limits={limits}
          page={shownPage}
          shownMonth={daysMonth}
          today={today}
          onChoose={handleChoice}
        />
      )
    }

    return (
      <CalendarDayGrid
        createKeyboard={createPageKeyboard}
        isShown={isShown}
        limits={limits}
        mode={mode}
        month={shownPage.month}
        selectedDay={selectedDay}
        selectedSpan={selectedSpan}
        showOutsideDays={showOutsideDays}
        today={today}
        onDayPress={handleDayPress}
      />
    )
  }

  return (
    <View
      accessibilityLabel={title}
      style={[looks.room, style]}
      onKeyDown={closeOnEscape}
    >
      <CalendarCaption
        buttonVariant={buttonVariant}
        captionLayout={captionLayout}
        isMonthKnown
        words={allLabels}
        limits={limits}
        page={page}
        titleRef={titleRef}
        onTitlePress={handleTitlePress}
        onTurn={handleTurn}
      />

      {showToday && (
        <TodayButton
          isDisabled={isTodayAllowed == false && isInBuiltPage == false}
          label={allLabels.today}
          onPress={handleTodayPress}
        />
      )}

      <CalendarPageStack
        height={gridSize.height}
        page={page}
        showPage={showPage}
        width={gridSize.width}
      />

      <Announcement words={spokenPage} />
    </View>
  )
}

export function CalendarDayButton(props: CalendarDayButtonProps) {
  return <CalendarDay {...props} keyboard={null} />
}

function TodayButton({ label, isDisabled, onPress }: TodayButtonProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={[looks.todayButton, isDisabled && looks.disabledTodayButton]}
    >
      <Text style={looks.todayLabel}>{label}</Text>
    </Pressable>
  )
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    room: {
      alignSelf: 'flex-start',
      gap: design.dialogGap,
    },
    todayButton: {
      alignItems: 'center',
      alignSelf: 'center',
      borderRadius: design.radiusMedium,
      height: design.controlHeight,
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    disabledTodayButton: {
      opacity: design.disabledOpacity,
    },
    todayLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
