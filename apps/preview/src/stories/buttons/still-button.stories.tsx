import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect } from 'storybook/test'
import { Button, type ButtonProps } from 'touchmade/button'
import { ConfirmButton } from 'touchmade/confirm-button'
import { CountButton } from 'touchmade/count-button'
import { StatusButton } from 'touchmade/status-button'

function keepPage() {}

const still: ButtonProps = {
  entrance: 'none',
  label: 'Save',
  movement: null,
  onPress: keepPage,
}

function StillButtons() {
  return (
    <View>
      <Button {...still} label="Save" />
      <Button {...still} label="Cancel" variant="outline" />
      <Button {...still} label="More" variant="ghost" />
      <Button {...still} label="Terms" variant="link" />
      <StatusButton {...still} label="Send" />
      <CountButton {...still} count={3} label="Inbox" />
      <ConfirmButton {...still} label="Delete" question="Sure?" />
    </View>
  )
}

const meta = {
  title: 'Button without a movement',
  component: StillButtons,
} satisfies Meta<typeof StillButtons>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// A browser tells the button about a press only after a moment.
const PRESS_MILLISECONDS = 150

function holdForAMoment() {
  return new Promise(function holdOn(resolve) {
    setTimeout(resolve, PRESS_MILLISECONDS)
  })
}

async function keepsItsSizeWhilePressed({ canvas, userEvent }: PlayStep) {
  for (const button of canvas.getAllByRole('button')) {
    const { width, height } = button.getBoundingClientRect()

    await userEvent.pointer({ keys: '[MouseLeft>]', target: button })
    await holdForAMoment()

    const pressed = button.getBoundingClientRect()

    await expect(getComputedStyle(button).transform).toBe('none')
    await expect(pressed.width).toBe(width)
    await expect(pressed.height).toBe(height)

    await userEvent.pointer({ keys: '[/MouseLeft]', target: button })
  }
}

export const StaysStillWhilePressed: Story = {
  play: keepsItsSizeWhilePressed,
}
