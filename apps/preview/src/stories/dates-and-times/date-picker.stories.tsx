import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { DatePicker } from 'touchmade/date-picker'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'

import copy from '@/copy/date-picker.json'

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
    <View testID="narrow page" style={looks.narrowPage}>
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

const looks = StyleSheet.create({
  // Little more than the seven days of a month.
  narrowPage: {
    gap: 24,
    width: 258,
  },
})
