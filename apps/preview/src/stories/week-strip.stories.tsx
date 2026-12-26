import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { WeekStrip } from 'base-native/week-strip'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/week-strip.json'
import { WeekStripShowcase } from '@/pages/week-strip-showcase'

const meta = {
  title: 'Week strip',
  component: WeekStripShowcase,
} satisfies Meta<typeof WeekStripShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function bookAClassNextWeek({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Next week' }))
  await userEvent.click(
    await canvas.findByRole('button', { name: /Tuesday 16 March/ }),
  )
  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseBook }))

  await expect(canvas.getByText(copy.showcaseBooked)).toBeVisible()
}

async function walkDaysWithArrows({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: /Tuesday 9 March/ }).focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByText('Back care')).toBeVisible()

  await userEvent.keyboard('{PageDown}')

  const nextWednesday = await canvas.findByRole('button', {
    name: /Wednesday 17 March/,
  })

  await waitFor(function isFocused() {
    return expect(nextWednesday).toHaveFocus()
  })
  await expect(canvas.getByText(copy.showcaseRest)).toBeVisible()
}

async function waitForWidth() {
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
}

// The finger goes along the points one after the other, across in pixels.
async function pull(day: HTMLElement, points: readonly number[]) {
  const place = day.getBoundingClientRect()

  for (const point of points) {
    await fireEvent.mouseMove(day, {
      clientX: place.left + 10 + point,
      clientY: place.top + 10,
      buttons: 1,
    })
  }
}

async function press(day: HTMLElement) {
  const place = day.getBoundingClientRect()

  await fireEvent.mouseDown(day, {
    clientX: place.left + 10,
    clientY: place.top + 10,
    button: 0,
    buttons: 1,
  })
}

async function swipeToTheNextWeek({ canvas }: PlayStep) {
  await waitForWidth()

  const day = canvas.getByRole('button', { name: /Thursday 11 March/ })

  await press(day)
  await pull(day, [-20, -90, -180, -240])
  await fireEvent.mouseUp(day)

  await expect(
    await canvas.findByRole('button', { name: /Thursday 18 March/ }),
  ).toBeInTheDocument()
}

const MARCH_DAY = new Date(2027, 2, 9)
const MAY_DAY = new Date(2027, 4, 5)

function ChangingApp() {
  const [day, setDay] = useState(MARCH_DAY)

  function jump() {
    setDay(MAY_DAY)
  }

  return (
    <View>
      <WeekStrip locale="en-GB" onValueChange={setDay} value={day} />
      <Pressable accessibilityRole="button" onPress={jump}>
        <Text>Jump</Text>
      </Pressable>
    </View>
  )
}

function showChangingApp() {
  return <ChangingApp />
}

async function letTheAppInterrupt({ canvas }: PlayStep) {
  await waitForWidth()

  const day = canvas.getByRole('button', { name: /Thursday 11 March/ })

  await press(day)
  await pull(day, [-20, -90])
  canvas.getByRole('button', { name: 'Jump' }).click()

  const newDay = await canvas.findByRole('button', { name: /Wednesday 5 May/ })

  await pull(newDay, [-180, -240])
  await fireEvent.mouseUp(newDay)
  await waitForWidth()

  await expect(
    canvas.getByRole('button', { name: /Wednesday 5 May/ }),
  ).toBeInTheDocument()
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <WeekStrip defaultValue={MARCH_DAY} locale="en-GB" />
    </DirectionProvider>
  )
}

async function swipeRightToTheNextWeek({ canvas }: PlayStep) {
  await waitForWidth()

  const day = canvas.getByRole('button', { name: /Thursday 11 March/ })

  await press(day)
  await pull(day, [20, 200, 500, 700])
  await fireEvent.mouseUp(day)

  await expect(
    await canvas.findByRole('button', { name: /Thursday 18 March/ }),
  ).toBeInTheDocument()
}

export const BookingNextWeek: Story = {
  play: bookAClassNextWeek,
}

export const ArrowKeys: Story = {
  play: walkDaysWithArrows,
}

export const Swiped: Story = {
  play: swipeToTheNextWeek,
}

export const ChangedByTheAppWhilePulled: Story = {
  render: showChangingApp,
  play: letTheAppInterrupt,
}

export const SwipedRightToLeft: Story = {
  render: showRightToLeft,
  play: swipeRightToTheNextWeek,
}

function showLastAllowedDay() {
  return (
    <WeekStrip defaultValue={MARCH_DAY} locale="en-GB" maxDate={MARCH_DAY} />
  )
}

async function walkPastTheLastDay({ canvas, userEvent }: PlayStep) {
  const lastDay = canvas.getByRole('button', { name: /Tuesday 9 March/ })

  lastDay.focus()
  await userEvent.keyboard('{ArrowRight}')
  await waitForWidth()

  await expect(lastDay).toHaveFocus()
  await expect(lastDay).toHaveAttribute('aria-pressed', 'true')
}

export const KeysStopAtTheLastDay: Story = {
  render: showLastAllowedDay,
  play: walkPastTheLastDay,
}
