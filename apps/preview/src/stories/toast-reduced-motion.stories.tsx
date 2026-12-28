import type { Meta, StoryObj } from '@storybook/react-native'
import { AccessibilityInfo, StyleSheet, View } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { Toaster, toast } from 'touchmade/toast'

import { waitMilliseconds } from '@/stories/drag'
import { holdMovements } from '@/stories/held-movements'
import { isToastInButton } from '@/stories/toast-in-button'

const SETTING_ARRIVES_WITHIN = 100
const FIRST_MESSAGE = 'Rota saved'
const SECOND_MESSAGE = 'Rota sent'

const meta = {
  title: 'Toast with reduced motion',
  component: CalmToasts,
  // The controls ask the phone only once, so this story has a file of its own.
  beforeEach() {
    spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  },
} satisfies Meta<typeof CalmToasts>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function saveRota() {
  toast(FIRST_MESSAGE)
}

function sendRota() {
  toast(SECOND_MESSAGE)
}

function CalmToasts() {
  return (
    <View style={looks.stage}>
      <Button entrance="none" label="Save" onPress={saveRota} />
      <Button entrance="none" label="Send" onPress={sendRota} />
      <Toaster />
    </View>
  )
}

const looks = StyleSheet.create({
  stage: {
    width: 360,
    height: 360,
  },
})

function readFrame(words: HTMLElement) {
  const plate = words.closest('[role=alert]')

  if (plate == null) {
    throw new Error('Expected a toast around the words')
  }

  return plate.getBoundingClientRect()
}

async function arriveWithoutFlying({ canvas, userEvent }: PlayStep) {
  await waitMilliseconds(SETTING_ARRIVES_WITHIN)

  const saveButton = canvas.getByRole('button', { name: 'Save' })
  const { endMovements } = holdMovements()

  await userEvent.click(saveButton)
  await expect(await canvas.findByText(FIRST_MESSAGE)).toBeInTheDocument()

  // A drop would show up in the button now, and stay there while it is held.
  await waitMilliseconds(SETTING_ARRIVES_WITHIN)
  await expect(isToastInButton(saveButton)).toBe(false)

  await endMovements()
  toast.dismiss()
  await endMovements()
}

export const ArrivesInItsPlace: Story = { play: arriveWithoutFlying }

async function standOneBelowTheOther({ canvas, userEvent }: PlayStep) {
  await waitMilliseconds(SETTING_ARRIVES_WITHIN)
  await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))

  const firstWords = await canvas.findByText(FIRST_MESSAGE)
  const secondWords = await canvas.findByText(SECOND_MESSAGE)

  await waitFor(async function standApart() {
    const gap = readFrame(secondWords).top - readFrame(firstWords).bottom

    await expect(gap).toBeGreaterThan(6)
  })

  toast.dismiss()
}

export const LieInNoPile: Story = { play: standOneBelowTheOther }
