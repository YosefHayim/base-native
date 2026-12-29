import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect, screen } from 'storybook/test'
import { TimePicker } from 'touchmade/time-picker'

import copy from '@/copy/time-picker.json'
import { TimePickerShowcase } from '@/examples/dates-and-times/time-picker-showcase'

const meta = {
  title: 'Time picker',
  component: TimePickerShowcase,
} satisfies Meta<typeof TimePickerShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// Shows what the app gets beside what the reader sees.
function KeptPickup() {
  const [time, setTime] = useState<string | null>('09:30')

  return (
    <>
      <TimePicker
        clock={12}
        label={copy.pickupLabel}
        maxTime="13:30"
        minTime="07:00"
        onValueChange={setTime}
        value={time}
      />
      <Text testID="kept-time">{time ?? 'none'}</Text>
    </>
  )
}

function findField({ canvas }: PlayStep) {
  return canvas.getByRole('textbox', { name: copy.pickupLabel })
}

async function typeATime(step: PlayStep) {
  const { canvas, userEvent } = step
  const field = findField(step)
  const keptTime = canvas.getByTestId('kept-time')

  await userEvent.clear(field)
  await userEvent.type(field, '1115{Enter}')
  await expect(keptTime).toHaveTextContent('11:15')

  await userEvent.clear(field)
  await userEvent.type(field, '4pm{Enter}')
  await expect(keptTime).toHaveTextContent('13:30')

  await userEvent.clear(field)
  await userEvent.tab()
  await expect(keptTime).toHaveTextContent('none')
}

async function refuseWords(step: PlayStep) {
  const { canvas, userEvent } = step
  const field = findField(step)

  await userEvent.clear(field)
  await userEvent.type(field, 'soon{Enter}')

  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await expect(canvas.getByTestId('kept-time')).toHaveTextContent('09:30')

  await userEvent.keyboard('{Escape}')

  await expect(field).not.toHaveAttribute('aria-invalid', 'true')
}

async function stepWithArrows(step: PlayStep) {
  const { canvas, userEvent } = step

  await userEvent.click(findField(step))
  await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowDown}')

  await expect(canvas.getByTestId('kept-time')).toHaveTextContent('09:35')
}

async function takeTheWheels({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', {
      name: `${copy.pickupLabel}: Choose a time`,
    }),
  )
  await userEvent.click(screen.getByRole('button', { name: 'Done' }))

  await expect(screen.queryByRole('button', { name: 'Done' })).toBeNull()
  await expect(canvas.getByTestId('kept-time')).toHaveTextContent('09:30')
}

export const ATypedTimeIsKept: Story = { play: typeATime, render: KeptPickup }

export const WordsAreRefused: Story = { play: refuseWords, render: KeptPickup }

export const ArrowsMoveByOneStep: Story = {
  play: stepWithArrows,
  render: KeptPickup,
}

export const TheWheelsStartAtTheTime: Story = {
  play: takeTheWheels,
  render: KeptPickup,
}
