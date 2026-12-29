import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { MonthPicker } from 'touchmade/month-picker'

import { MonthPickerShowcase } from '@/examples/dates-and-times/month-picker-showcase'

const meta = {
  title: 'Month picker',
  component: MonthPickerShowcase,
} satisfies Meta<typeof MonthPickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const march = new Date(2027, 2, 1)
const lastDay = new Date(2027, 7, 31)

async function chooseOverNewYear({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('5 months')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'February 2027' }))
  await expect(canvas.getByText('Choose the last month')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Previous year' }))
  await userEvent.click(
    await canvas.findByRole('button', { name: 'December 2026' }),
  )

  await expect(canvas.getByText('Dec 2026 – Feb 2027')).toBeVisible()
  await expect(canvas.getByText('3 months')).toBeVisible()
  await expect(canvas.getByText('€3,140')).toBeVisible()
}

function showField() {
  return (
    <MonthPicker
      defaultMonth={march}
      label="Card expires"
      layout="field"
      maxDate={lastDay}
    />
  )
}

async function chooseInAField({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Card expires, Choose a month' }),
  )

  const august = await screen.findByRole('button', { name: 'August 2027' })

  await expect(
    screen.getByRole('button', { name: 'September 2027' }),
  ).toBeDisabled()
  await userEvent.click(august)

  await expect(
    await canvas.findByRole('button', { name: 'Card expires, August 2027' }),
  ).toBeVisible()
  await waitFor(function isClosed() {
    return expect(
      screen.queryByRole('button', { name: 'September 2027' }),
    ).toBeNull()
  })
}

function showMonth() {
  return <MonthPicker defaultValue={march} />
}

async function walkIntoTheNextYear({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'March 2027' }).focus()
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')

  await waitFor(function isOnDecember() {
    return expect(
      canvas.getByRole('button', { name: 'December 2027' }),
    ).toHaveFocus()
  })
  await userEvent.keyboard('{ArrowRight}')

  const january = await canvas.findByRole('button', { name: 'January 2028' })

  await waitFor(function isOnJanuary() {
    return expect(january).toHaveFocus()
  })
  await userEvent.keyboard('{Enter}')
  await expect(january).toHaveAttribute('aria-selected', 'true')
}

export const SpanOverNewYear: Story = { play: chooseOverNewYear }

export const InAField: Story = { render: showField, play: chooseInAField }

export const ArrowKeysTurnThePage: Story = {
  render: showMonth,
  play: walkIntoTheNextYear,
}
