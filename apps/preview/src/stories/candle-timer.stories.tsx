import type { Meta, StoryObj } from '@storybook/react-native'
import { CandleTimer } from 'base-native/candle-timer'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

interface TeaTimerProps {
  seconds: number
}

const teaMarks = [{ secondsLeft: 2, label: 'Warm the cup' }]

function TeaTimer({ seconds }: TeaTimerProps) {
  const [timesFinished, setTimesFinished] = useState(0)

  function countFinish() {
    setTimesFinished(function addOne(earlierTimes) {
      return earlierTimes + 1
    })
  }

  return (
    <View>
      <CandleTimer
        label="Tea"
        marks={teaMarks}
        onFinish={countFinish}
        seconds={seconds}
      />
      <Text>{`Finished ${timesFinished} times`}</Text>
    </View>
  )
}

const meta = {
  title: 'Candle timer',
  component: TeaTimer,
  args: { seconds: 60 },
} satisfies Meta<typeof TeaTimer>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const patience = { timeout: 5000 }

function waitMilliseconds(milliseconds: number) {
  return new Promise(function waitForTimer(finish) {
    setTimeout(finish, milliseconds)
  })
}

async function blowOutAndLightAgain({ canvas, userEvent }: PlayStep) {
  const candle = canvas.getByRole('button')

  await expect(candle).toHaveAccessibleName(
    'Tea. 1 minute left. Light the candle',
  )
  await expect(canvas.getByText('1:00')).toBeVisible()

  await userEvent.click(candle)
  await canvas.findByText('0:58', {}, patience)

  await userEvent.click(candle)
  await expect(candle).toHaveAccessibleName(
    'Tea. Less than a minute left. Light the candle',
  )

  await waitMilliseconds(1500)
  await expect(canvas.getByText('0:58')).toBeVisible()

  await userEvent.click(candle)
  await canvas.findByText('0:57', {}, patience)
}

async function lightWithKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')

  await expect(canvas.getByRole('button')).toHaveAccessibleName(
    'Tea. 1 minute left. Blow out the candle',
  )
}

async function burnDownOnce({ canvas, canvasElement, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button'))

  await waitFor(function isMarkSpoken() {
    const news = canvasElement.querySelector('[aria-live]')

    expect(news).toHaveTextContent('Warm the cup')
  }, patience)

  await canvas.findByText('Finished 1 times', {}, patience)
  await expect(
    canvas.getByText('The candle has burned down'),
  ).toBeInTheDocument()
  await expect(canvas.getByRole('button')).toBeDisabled()

  await waitMilliseconds(1200)
  await expect(canvas.getByText('Finished 1 times')).toBeVisible()
}

export const BlownOutGoesOnFromThere: Story = {
  play: blowOutAndLightAgain,
}

export const LitWithTheKeyboard: Story = {
  play: lightWithKeyboard,
}

export const BurnsDownOnce: Story = {
  args: { seconds: 3 },
  play: burnDownOnce,
}
