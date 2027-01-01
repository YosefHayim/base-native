import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { DatePicker } from 'touchmade/date-picker'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import type { CalendarSpan } from 'touchmade/parts/calendar-days'

import copy from '@/copy/date-picker.json'
import { giveTheClockBack, pretendNowIs } from '@/stories/steps/pretended-clock'

function SinglePicker() {
  return <DatePicker layout="single" />
}

function DateTimePicker() {
  const [visit, setVisit] = useState<Date | null>(null)

  return (
    <>
      <DatePicker
        clock={24}
        maxDate={new Date(2027, 2, 12, 16, 0)}
        minDate={new Date(2027, 2, 8, 10, 30)}
        mode="date-time"
        onValueChange={setVisit}
        value={visit}
      />
      <Text testID="visit">{visit?.toString() ?? 'none'}</Text>
    </>
  )
}

function RangePresetsPicker() {
  return <DatePicker layout="rangePresets" />
}

function CalendarPicker() {
  return <DatePicker layout="calendar" />
}

function CalendarCardPicker() {
  return <DatePicker layout="calendarCard" />
}

function RangePicker() {
  return <DatePicker layout="range" />
}

const meta = {
  title: 'Date picker',
  component: SinglePicker,
} satisfies Meta<typeof SinglePicker>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pickADay({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('button', {
    name: 'Open calendar, Pick a day',
  })
  const fieldText = canvas.getByText(copy.labels.placeholder)

  await expect(fieldText).toHaveTextContent(copy.labels.placeholder)

  await userEvent.click(field)

  const today = new Date()

  const dayFormatter = new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const todayLabel = dayFormatter.format(today)

  await waitFor(async function showToday() {
    const todayButton = screen.getByRole('button', { name: todayLabel })

    await expect(todayButton).toBeVisible()
  })

  const todayButton = screen.getByRole('button', { name: todayLabel })

  await userEvent.click(todayButton)

  await expect(fieldText).toHaveTextContent(todayLabel)
}

async function applyLastSevenDays({ canvas, userEvent }: PlayStep) {
  const presetCaption = canvas.getByLabelText('Chosen preset, None')

  await expect(presetCaption).toHaveTextContent(copy.labels.noPreset)

  const lastSevenDays = canvas.getByRole('button', {
    name: copy.labels.lastSevenDays,
  })

  await userEvent.click(lastSevenDays)

  await expect(presetCaption).toHaveTextContent(copy.labels.lastSevenDays)
}

function PickerUntil2020() {
  return (
    <DatePicker
      words={{ calendar: { chooseMonth: 'All months' } }}
      layout="rangePresets"
      maxDate={new Date(2020, 5, 10)}
    />
  )
}

async function stayBeforeTheLastDay({ canvas }: PlayStep) {
  const lastSevenDays = canvas.getByRole('button', {
    name: copy.labels.lastSevenDays,
  })

  await expect(lastSevenDays).toBeDisabled()
  await expect(
    canvas.getByRole('button', { name: 'June 2020, All months' }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Next month' }),
  ).toBeDisabled()
}

export const DaysAfterTheLastOneAreForbidden: Story = {
  play: stayBeforeTheLastDay,
  render: PickerUntil2020,
}

export const Single: Story = {
  play: pickADay,
}

async function pickADayAndATime({ canvas, userEvent }: PlayStep) {
  const time = canvas.getByRole('textbox', { name: copy.labels.timeLabel })
  const visit = canvas.getByTestId('visit')

  await userEvent.type(time, '9:00{Enter}')
  await expect(visit).toHaveTextContent('none')

  const day = canvas.getByRole('button', { name: 'Open calendar, Pick a day' })

  await userEvent.click(day)
  await userEvent.click(screen.getByRole('button', { name: 'March 9, 2027' }))

  await expect(visit).toHaveTextContent('Mar 09 2027 09:00')

  await expect(day).toHaveTextContent('March 9, 2027')
  await expect(day).toHaveTextContent('Tue')
  await expect(day).toHaveAccessibleName(
    'Open calendar, Tuesday, March 9, 2027',
  )
  await userEvent.click(day)
  await userEvent.click(screen.getByRole('button', { name: 'March 8, 2027' }))

  await expect(visit).toHaveTextContent('Mar 08 2027 10:30')
  await expect(time).toHaveValue('10:30')
}

export const DateTime: Story = {
  play: pickADayAndATime,
  render: DateTimePicker,
}

function todayAt(hours: number, minutes: number) {
  const moment = new Date()

  moment.setHours(hours, minutes, 0, 0)

  return moment
}

function OpeningHours() {
  const [visit, setVisit] = useState<Date | null>(null)
  const [opening] = useState(todayAt(10, 30))
  const [closing] = useState(todayAt(16, 0))

  return (
    <>
      <DatePicker
        clock={24}
        maxDate={closing}
        minDate={opening}
        mode="time"
        onValueChange={setVisit}
        value={visit}
      />
      <Text testID="visit">{visit?.toTimeString() ?? 'none'}</Text>
    </>
  )
}

// The note is there twice: once to read, and once for a screen reader.
async function expectNotes(canvas: PlayStep['canvas'], words: string) {
  const notes = await canvas.findAllByText(words)

  await expect(notes).toHaveLength(2)
}

async function typeTimesOutsideTheHours({ canvas, userEvent }: PlayStep) {
  const time = canvas.getByRole('textbox', { name: copy.labels.timeLabel })
  const visit = canvas.getByTestId('visit')

  await userEvent.type(time, '9:02{Enter}')

  await expectNotes(canvas, 'Set to 10:30, the closest one you can choose.')
  await expect(time).toHaveValue('10:30')
  await expect(visit).toHaveTextContent('10:30:00')

  await userEvent.clear(time)
  await userEvent.type(time, '18:00{Enter}')

  await expectNotes(canvas, 'Set to 16:00, the closest one you can choose.')
  await expect(time).toHaveValue('16:00')
  await expect(visit).toHaveTextContent('16:00:00')
}

export const TheNoteNamesTheSavedTime: Story = {
  play: typeTimesOutsideTheHours,
  render: OpeningHours,
}

function Alarm() {
  const [alarm, setAlarm] = useState<Date | null>(null)

  return (
    <>
      <DatePicker
        clock={24}
        mode="time"
        onValueChange={setAlarm}
        value={alarm}
      />
      <Text testID="alarm">{alarm?.toDateString() ?? 'none'}</Text>
    </>
  )
}

async function typeAfterMidnight({ canvas, userEvent }: PlayStep) {
  const time = canvas.getByRole('textbox', { name: copy.labels.timeLabel })

  await userEvent.click(time)
  pretendNowIs(new Date(2027, 2, 11, 0, 0))
  await userEvent.type(time, '7:30{Enter}')

  await expect(canvas.getByTestId('alarm')).toHaveTextContent('Thu Mar 11 2027')
}

export const ATimeTypedAfterMidnightIsOfTheNewDay: Story = {
  beforeEach() {
    pretendNowIs(new Date(2027, 2, 10, 23, 59))

    return giveTheClockBack
  },
  play: typeAfterMidnight,
  render: Alarm,
}

export const RangePresets: Story = {
  play: applyLastSevenDays,
  render: RangePresetsPicker,
}

export const Calendar: Story = {
  render: CalendarPicker,
}

export const CalendarCard: Story = {
  render: CalendarCardPicker,
}

export const Range: Story = {
  render: RangePicker,
}

const SAVED_TRIP = {
  from: new Date(2027, 2, 9),
  to: new Date(2027, 2, 13),
}
const LATER_TRIP = {
  from: new Date(2027, 6, 1),
  to: new Date(2027, 6, 4),
}
const ONLY_FIRST_DAY = { from: new Date(2027, 2, 9), to: null }

function PickerWithSavedTrip() {
  const [trip, setTrip] = useState<CalendarSpan | null>(SAVED_TRIP)

  return (
    <>
      <DatePicker
        layout="rangePresets"
        range={trip}
        onRangeChange={function saveTrip(nextTrip) {
          // This app takes only whole trips.
          if (nextTrip.to != null) {
            setTrip(nextTrip)
          }
        }}
      />
      <Button
        label="Later trip"
        onPress={function showLaterTrip() {
          setTrip(LATER_TRIP)
        }}
      />
      <Button
        label="No trip"
        onPress={function forgetTrip() {
          setTrip(null)
        }}
      />
    </>
  )
}

async function followTheRangeOfTheApp({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('March 9, 2027')).toBeVisible()
  await expect(canvas.getByText('March 13, 2027')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'March 10, 2027' }),
  ).toBeVisible()

  // The app refuses a trip without a last day.
  await userEvent.click(canvas.getByRole('button', { name: 'March 20, 2027' }))
  await expect(canvas.getByText('March 9, 2027')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Later trip' }))
  await expect(canvas.getByText('July 1, 2027')).toBeVisible()
  await expect(canvas.getByText('July 4, 2027')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'July 2, 2027' }),
  ).toBeVisible()

  const preset = canvas.getByRole('button', {
    name: copy.labels.lastSevenDays,
  })

  await userEvent.click(preset)
  await expect(preset).toHaveAttribute('aria-selected', 'true')

  await userEvent.click(canvas.getByRole('button', { name: 'No trip' }))
  await expect(canvas.getAllByText(copy.labels.emptyDay)).toHaveLength(2)
  await expect(preset).toHaveAttribute('aria-selected', 'false')
}

export const RangeOfTheApp: Story = {
  play: followTheRangeOfTheApp,
  render: PickerWithSavedTrip,
}

function PickerStartingWithOneDay() {
  return <DatePicker defaultRange={ONLY_FIRST_DAY} layout="range" />
}

async function finishTheRange({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('March 9, 2027')).toBeVisible()
  await expect(canvas.getByText(copy.labels.emptyDay)).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'March 12, 2027' }))

  await expect(canvas.getByText('March 12, 2027')).toBeVisible()
}

export const RangeAtTheStart: Story = {
  play: finishTheRange,
  render: PickerStartingWithOneDay,
}

function ChosenTuesday() {
  return <DatePicker value={new Date(2027, 2, 9)} />
}

async function showTheWholeWeekday({ canvas }: PlayStep) {
  const field = canvas.getByRole('button', {
    name: 'Open calendar, Tuesday, March 9, 2027',
  })
  const weekday = canvas.getByText('Tue')

  // As a phone draws it for somebody who chose the largest text.
  weekday.style.fontSize = '36px'
  weekday.style.lineHeight = '54px'

  const weekdayFrame = weekday.getBoundingClientRect()
  const leafFrame = weekday.parentElement?.getBoundingClientRect()
  const fieldFrame = field.getBoundingClientRect()

  await expect(leafFrame?.bottom).toBeGreaterThanOrEqual(weekdayFrame.bottom)
  await expect(fieldFrame.bottom).toBeGreaterThan(weekdayFrame.bottom)
}

export const LargeText: Story = {
  play: showTheWholeWeekday,
  render: ChosenTuesday,
}

const roomyDesign = createDesign({ density: 'roomy' })

function NarrowCards() {
  return (
    <View testID="narrow page" style={styles.narrowPage}>
      <DatePicker layout="calendarCard" value={new Date(2027, 2, 9)} />

      <DesignProvider design={roomyDesign}>
        <DatePicker layout="calendarCard" value={new Date(2026, 4, 9)} />
      </DesignProvider>
    </View>
  )
}

async function reachTheLastWeekday({ canvas }: PlayStep) {
  const page = canvas.getByTestId('narrow page').getBoundingClientRect()
  const saturday = canvas.getByRole('button', { name: 'March 13, 2027' })
  const roomySaturday = canvas.getByRole('button', { name: 'May 16, 2026' })

  await expect(saturday.getBoundingClientRect().right).toBeLessThan(page.right)

  const { scrollWidth, clientWidth } = findSidewaysScroller(saturday)

  await expect(scrollWidth).toBe(clientWidth)

  // The large days need more room, so their month scrolls.
  const scroller = findSidewaysScroller(roomySaturday)

  scroller.scrollLeft = 1000

  await expect(roomySaturday.getBoundingClientRect().right).toBeLessThan(
    page.right,
  )
}

function findSidewaysScroller(element: HTMLElement) {
  let scroller = element

  while (
    scroller.parentElement != null &&
    getComputedStyle(scroller).overflowX != 'auto'
  ) {
    scroller = scroller.parentElement
  }

  return scroller
}

export const NarrowCard: Story = {
  play: reachTheLastWeekday,
  render: NarrowCards,
}

const styles = StyleSheet.create({
  // Little more than the seven days of a month.
  narrowPage: {
    gap: 24,
    width: 258,
  },
})
