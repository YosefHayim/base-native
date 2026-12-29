import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { MoonDial } from 'touchmade/moon-dial'

import copy from '@/copy/moon-dial.json'
import { MoonDialExamples } from '@/examples/dates-and-times/moon-dial-examples'
import { MoonDialShowcase } from '@/examples/dates-and-times/moon-dial-showcase'

const meta = {
  title: 'Moon dial',
  component: MoonDialShowcase,
} satisfies Meta<typeof MoonDialShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The dial of these stories starts on Thursday, August 20, 2026.
async function turnWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const dial = canvas.getByRole('slider', { name: 'Moon' })

  await userEvent.tab()
  await expect(dial).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByText('Friday, August 21, 2026')).toBeVisible()
  await expect(canvas.getByText('Waxing gibbous')).toBeVisible()

  // The dial says these itself, so a screen reader skips the written ones.
  for (const words of ['Friday, August 21, 2026', 'Waxing gibbous']) {
    const hiddenWords = canvas.getByText(words).closest('[aria-hidden="true"]')

    await expect(hiddenWords).not.toBeNull()
  }

  await userEvent.keyboard('{PageUp}')
  await expect(canvas.getByText('Friday, August 28, 2026')).toBeVisible()
  await expect(canvas.getByText('Full moon')).toBeVisible()
  await expect(dial).toHaveAttribute(
    'aria-valuetext',
    'Friday, August 28, 2026, Full moon, 100% lit',
  )
}

async function pressTheTop({ canvas, userEvent }: PlayStep) {
  const dial = canvas.getByRole('slider')
  const frame = dial.getBoundingClientRect()
  const across = frame.left + frame.width / 2
  const down = frame.top + 12
  const top = { clientX: across, pageX: across, clientY: down, pageY: down }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: dial, coords: top },
    { keys: '[/MouseLeft]', target: dial, coords: top },
  ])

  await expect(canvas.getByText('New moon')).toBeVisible()
  await expect(canvas.getByText('Wednesday, August 12, 2026')).toBeVisible()
}

async function lookOnly({ canvas, userEvent }: PlayStep) {
  const dial = canvas.getByRole('slider', { name: copy.disabledName })

  await expect(dial).toHaveAttribute('aria-disabled', 'true')
  await expect(dial).toHaveAttribute('tabindex', '-1')

  await userEvent.click(dial)
  await expect(dial).toHaveAttribute(
    'aria-valuetext',
    'Friday, August 28, 2026, Full moon, 100% lit',
  )
}

function showExamples() {
  return <MoonDialExamples />
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <MoonDialShowcase />
    </DirectionProvider>
  )
}

const veryLongAgo = new Date(1600, 0, 1, 12)

function showVeryLongAgo() {
  return <MoonDial defaultValue={veryLongAgo} />
}

async function turnOldDate({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await userEvent.keyboard('{ArrowLeft}')
  await expect(canvas.getByText('Friday, December 31, 1599')).toBeVisible()
}

const afternoon = new Date(2026, 7, 20, 14, 30)

// Stores only the day, as many apps do.
function DayKeeper() {
  const [day, setDay] = useState(afternoon)
  const [reportCount, setReportCount] = useState(0)

  function storeDay(date: Date) {
    setDay(new Date(date.getFullYear(), date.getMonth(), date.getDate()))
    setReportCount(reportCount + 1)
  }

  return (
    <>
      <MoonDial onValueChange={storeDay} value={day} />
      <Text>{`Reported ${reportCount} times`}</Text>
    </>
  )
}

async function holdStillOnTheNextDay({ canvas, userEvent }: PlayStep) {
  const dial = canvas.getByRole('slider')
  const frame = dial.getBoundingClientRect()
  const across = frame.left + frame.width / 2
  const middle = frame.top + frame.height / 2

  function pointAt(pixelsFromMiddle: number) {
    const x = across - pixelsFromMiddle
    const y = middle + 60

    return { clientX: x, pageX: x, clientY: y, pageY: y }
  }

  // The first pull turns one day on, the next ones stay on that day.
  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: dial, coords: pointAt(0) },
    { target: dial, coords: pointAt(13) },
    { target: dial, coords: pointAt(14) },
    { target: dial, coords: pointAt(13) },
    { target: dial, coords: pointAt(14) },
    { keys: '[/MouseLeft]', target: dial, coords: pointAt(14) },
  ])

  await expect(canvas.getByText('Friday, August 21, 2026')).toBeInTheDocument()
  await expect(canvas.getByText('Reported 1 times')).toBeVisible()
}

function showDayKeeper() {
  return <DayKeeper />
}

export const OneReportForEachDay: Story = {
  render: showDayKeeper,
  play: holdStillOnTheNextDay,
}

export const WithTheKeyboard: Story = { play: turnWithTheKeyboard }

export const PressedOnTheRing: Story = { play: pressTheTop }

// A dial turns the way of a clock in every language.
export const RightToLeft: Story = {
  render: showRightToLeft,
  play: turnWithTheKeyboard,
}

export const LongAgo: Story = { render: showVeryLongAgo, play: turnOldDate }

export const Examples: Story = { render: showExamples, play: lookOnly }
