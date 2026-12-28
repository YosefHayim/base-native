import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { DatePicker } from 'touchmade/date-picker'

import copy from '@/copy/date-picker.json'

function SinglePicker() {
  return <DatePicker labels={copy.labels} layout="single" />
}

function DateTimePicker() {
  const [visit, setVisit] = useState<Date | null>(null)

  return (
    <>
      <DatePicker
        clock={24}
        labels={copy.labels}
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
  return <DatePicker labels={copy.labels} layout="rangePresets" />
}

function CalendarPicker() {
  return <DatePicker labels={copy.labels} layout="calendar" />
}

function CalendarCardPicker() {
  return <DatePicker labels={copy.labels} layout="calendarCard" />
}

function RangePicker() {
  return <DatePicker labels={copy.labels} layout="range" />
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
      labels={{ ...copy.labels, calendar: { chooseMonth: 'All months' } }}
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

  await expect(day).toHaveAccessibleName(`Open calendar, ${day.textContent}`)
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
