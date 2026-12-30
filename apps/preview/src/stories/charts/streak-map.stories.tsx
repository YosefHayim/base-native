import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fireEvent } from 'storybook/test'
import { StreakMap } from 'touchmade/streak-map'

import { StreakMapShowcase } from '@/examples/charts/streak-map-showcase'
import { waitForFirstLayout } from '@/stories/steps/wait'

const meta = {
  title: 'Streak map',
  component: StreakMapShowcase,
} satisfies Meta<typeof StreakMapShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readADayByPress({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('Longest streak 19 days')).toBeVisible()

  await userEvent.click(await canvas.findByTestId('streak-day-2027-06-29'))

  await expect(canvas.getByText(/pages on 29 June/)).toBeVisible()
}

async function walkDaysWithArrows({ canvas, userEvent }: PlayStep) {
  const map = canvas.getByRole('slider', { name: /Reading/ })

  map.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByText(/pages on 30 June/)).toBeVisible()

  await userEvent.keyboard('{ArrowUp}{ArrowLeft}')
  await expect(canvas.getByText(/pages on 22 June/)).toBeVisible()
  await expect(map.getAttribute('aria-valuetext')).toContain('22 June')
}

async function readDaysBySliding({ canvas }: PlayStep) {
  await waitForFirstLayout()

  const square = canvas.getByTestId('streak-day-2027-06-15')
  const place = square.getBoundingClientRect()
  const start = {
    clientX: place.left + place.width / 2,
    clientY: place.top + place.height / 2,
  }
  const oneWeekOn = { ...start, clientX: start.clientX + place.width }

  await fireEvent.mouseDown(square, { ...start, button: 0, buttons: 1 })
  await fireEvent.mouseMove(square, { ...oneWeekOn, buttons: 1 })
  await fireEvent.mouseMove(square, { ...oneWeekOn, buttons: 1 })
  await expect(canvas.getByText(/pages on 22 June/)).toBeVisible()

  await fireEvent.mouseUp(square, oneWeekOn)
  await expect(canvas.getByText(/pages on 22 June/)).toBeVisible()
}

const LONG_AGO = new Date(2027, 0, 2)

function showDayOutOfSight() {
  return (
    <View style={styles.narrow}>
      <StreakMap
        days={{ '2027-01-02': 1, '2027-06-30': 3 }}
        defaultValue={LONG_AGO}
        locale="en-GB"
      />
    </View>
  )
}

async function stepBackIntoSight({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('1 on 2 January')).toBeVisible()

  canvas.getByRole('slider').focus()
  await userEvent.keyboard('{ArrowLeft}')
  await expect(canvas.getByText('3 on 30 June')).toBeVisible()
}

const styles = StyleSheet.create({
  narrow: {
    width: 260,
  },
})

export const SlidOver: Story = {
  play: readDaysBySliding,
}

export const ChosenDayOutOfSight: Story = {
  render: showDayOutOfSight,
  play: stepBackIntoSight,
}

export const PressedDay: Story = {
  play: readADayByPress,
}

export const ArrowKeys: Story = {
  play: walkDaysWithArrows,
}
