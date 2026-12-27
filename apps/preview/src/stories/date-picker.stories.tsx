import type { Meta, StoryObj } from '@storybook/react-native'
import { DatePicker } from 'base-native/date-picker'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/date-picker.json'

function SinglePicker() {
  return <DatePicker labels={copy.labels} layout="single" />
}

function DateTimePicker() {
  return <DatePicker labels={copy.labels} layout="dateTime" />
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
  const field = canvas.getByRole('button', { name: copy.labels.openCalendar })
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
    const todayButton = canvas.getByRole('button', { name: todayLabel })

    await expect(todayButton).toBeVisible()
  })

  const todayButton = canvas.getByRole('button', { name: todayLabel })

  await userEvent.click(todayButton)

  await expect(fieldText).toHaveTextContent(todayLabel)
}

async function applyLastSevenDays({ canvas, userEvent }: PlayStep) {
  const presetCaption = canvas.getByLabelText(copy.labels.presetCaption)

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

export const DateTime: Story = {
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
