import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Countdown } from 'touchmade/countdown'

interface TicketSaleProps {
  secondsLeft: number
}

function TicketSale({ secondsLeft }: TicketSaleProps) {
  const [endsAt] = useState(function readSaleEnd() {
    return Date.now() + secondsLeft * 1000
  })
  const [timesEnded, setTimesEnded] = useState(0)

  function handleSaleEnd() {
    setTimesEnded(timesEnded + 1)
  }

  return (
    <View>
      <Countdown endsAt={endsAt} entrance="none" onFinish={handleSaleEnd} />
      <Text>{`Ended ${timesEnded} times`}</Text>
    </View>
  )
}

const meta = {
  title: 'Countdown',
  component: TicketSale,
  args: { secondsLeft: 2 },
} satisfies Meta<typeof TicketSale>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function endsOnce({ canvas }: PlayStep) {
  await expect(await canvas.findByText('02')).toBeVisible()

  await waitFor(
    function isOver() {
      expect(canvas.getByRole('timer')).toHaveAccessibleName('Time is up')
    },
    { timeout: 3000 },
  )

  await waitOneMoreSecond()

  await expect(canvas.getAllByText('00')).toHaveLength(4)
  await expect(canvas.getByText('Ended 1 times')).toBeVisible()
}

function waitOneMoreSecond() {
  return new Promise(function waitForTimer(finish) {
    setTimeout(finish, 1100)
  })
}

async function staysAtZero({ canvas }: PlayStep) {
  await expect(await canvas.findAllByText('00')).toHaveLength(4)
  await expect(canvas.getByText('Ended 1 times')).toBeVisible()
}

async function showsZerosWithoutEnding({ canvas }: PlayStep) {
  await expect(await canvas.findAllByText('00')).toHaveLength(4)
  await expect(canvas.getByText('Ended 0 times')).toBeVisible()
}

async function saysTheTimeInWords({ canvas }: PlayStep) {
  await waitFor(function hasWords() {
    expect(canvas.getByRole('timer')).toHaveAccessibleName(
      '1 day, 2 hours left',
    )
  })
}

export const Ending: Story = {
  play: endsOnce,
}

export const LongOver: Story = {
  args: { secondsLeft: -60 },
  play: staysAtZero,
}

export const UnknownDate: Story = {
  args: { secondsLeft: Number.NaN },
  play: showsZerosWithoutEnding,
}

export const ScreenReader: Story = {
  args: { secondsLeft: 26 * 60 * 60 + 20 },
  play: saysTheTimeInWords,
}
