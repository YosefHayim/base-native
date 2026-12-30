import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import { Calendar, isSameCalendarDay } from 'touchmade/calendar'
import { design } from 'touchmade/design'

import copy from '@/copy/calendar.json'
import { CalendarExamples } from '@/examples/dates-and-times/calendar-examples'

const meta = {
  title: 'Calendar',
  component: CalendarExamples,
} satisfies Meta<typeof CalendarExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isDayButton(button: HTMLElement) {
  const label = button.getAttribute('aria-label') ?? ''
  const isPreviousMonth = label == 'Previous month'

  if (isPreviousMonth) {
    return false
  }

  const isNextMonth = label == 'Next month'

  if (isNextMonth) {
    return false
  }

  const isTitle = label.endsWith('Choose a month')

  return isTitle == false
}

async function pickADay({ canvas, userEvent }: PlayStep) {
  const buttons = canvas.getAllByRole('button')
  const days = buttons.filter(isDayButton)
  const day = days[0]
  const isDayMissing = day == null

  if (isDayMissing) {
    throw new Error('calendar day missing')
  }

  const plateBefore = window.getComputedStyle(day).backgroundColor

  await userEvent.click(day)

  const plateAfter = window.getComputedStyle(day).backgroundColor
  const didChoose = plateBefore != plateAfter

  await expect(didChoose).toBe(true)
}

export const Composed: Story = {
  play: pickADay,
}

interface ChosenSpan {
  from: Date | null
  to: Date | null
}

interface ChosenSpanLineProps {
  span: ChosenSpan | null
}

function ChosenSpanLine({ span }: ChosenSpanLineProps) {
  const isMissingSpan = span == null

  if (isMissingSpan) {
    return null
  }

  const spanFrom = span.from
  const isMissingFrom = spanFrom == null

  if (isMissingFrom) {
    return null
  }

  const spanTo = span.to
  const isMissingTo = spanTo == null

  if (isMissingTo) {
    return null
  }

  return <Text style={styles.chosenLine}>{copy.bothEndsChosen}</Text>
}

function RangeCalendar() {
  const [selectedSpan, setSelectedSpan] = useState<ChosenSpan | null>(null)

  function handleSpanSelect(span: ChosenSpan) {
    setSelectedSpan(span)
  }

  return (
    <View style={styles.story}>
      <Calendar
        mode="range"
        onValueChange={handleSpanSelect}
        value={selectedSpan}
      />
      <ChosenSpanLine span={selectedSpan} />
    </View>
  )
}

function DropdownCalendar() {
  return <Calendar captionLayout="dropdown" />
}

interface ChosenTodayLineProps {
  day: Date | null
}

function ChosenTodayLine({ day }: ChosenTodayLineProps) {
  const isMissingDay = day == null

  if (isMissingDay) {
    return null
  }

  const today = new Date()
  const isToday = isSameCalendarDay(day, today)
  const isNotToday = isToday == false

  if (isNotToday) {
    return null
  }

  return <Text style={styles.chosenLine}>{copy.todayChosen}</Text>
}

function TodayCalendar() {
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)

  function handleDaySelect(day: Date) {
    setSelectedDay(day)
  }

  return (
    <View style={styles.story}>
      <Calendar onValueChange={handleDaySelect} value={selectedDay} showToday />
      <ChosenTodayLine day={selectedDay} />
    </View>
  )
}

async function chooseBothEnds({ canvas, userEvent }: PlayStep) {
  const buttons = canvas.getAllByRole('button')
  const days = buttons.filter(isDayButton)
  // At most six leading days belong to the previous month.
  const firstDayIndex = 14
  const secondDayIndex = 16
  const firstDay = days[firstDayIndex]
  const secondDay = days[secondDayIndex]
  const isFirstMissing = firstDay == null

  if (isFirstMissing) {
    throw new Error('calendar day missing')
  }

  const isSecondMissing = secondDay == null

  if (isSecondMissing) {
    throw new Error('calendar day missing')
  }

  await userEvent.click(firstDay)

  await userEvent.click(secondDay)

  const chosenLine = canvas.getByText(copy.bothEndsChosen)

  await expect(chosenLine).toBeVisible()
}

async function chooseToday({ canvas, userEvent }: PlayStep) {
  const todayButton = canvas.getByRole('button', { name: copy.today })

  await userEvent.click(todayButton)

  const chosenLine = canvas.getByText(copy.todayChosen)

  await expect(chosenLine).toBeVisible()
}

export const Range: Story = {
  render: RangeCalendar,
  play: chooseBothEnds,
}

export const Dropdown: Story = {
  render: DropdownCalendar,
}

export const Today: Story = {
  render: TodayCalendar,
  play: chooseToday,
}

const styles = StyleSheet.create({
  story: {
    gap: design.dialogGap,
  },
  chosenLine: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
