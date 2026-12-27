import type { Meta, StoryObj } from '@storybook/react-native'
import { Listener } from 'base-native/listener'
import { StyleSheet } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/listener.json'
import { ListenerPreview } from '@/pages/listener-preview'
import { ListenerShowcase } from '@/pages/listener-showcase'

const meta = {
  title: 'Listener',
  component: ListenerShowcase,
} satisfies Meta<typeof ListenerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const LID_LINES = '[role="button"] svg path:last-of-type'

function findEyes(canvasElement: HTMLElement): SVGGraphicsElement {
  const eyes = canvasElement.querySelector<SVGGraphicsElement>(LID_LINES)

  if (eyes == null) {
    throw new Error('The listener has no eyes')
  }

  return eyes
}

async function talkAboutTheExam({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseStart }),
  )

  await expect(
    await canvas.findByText(copy.showcaseListening),
  ).toBeInTheDocument()

  await waitFor(
    async function hearsTheFirstWords() {
      await expect(canvas.getByText('I keep mixing')).toBeVisible()
    },
    { timeout: 4000 },
  )
}

async function stopWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')

  const stopButton = await canvas.findByRole('button', {
    name: copy.showcaseStop,
  })

  await expect(stopButton).toHaveFocus()
  await userEvent.keyboard('{Enter}')

  await expect(
    canvas.getByRole('button', { name: copy.showcaseStart }),
  ).toBeVisible()
}

async function lookAcrossTheRoom({ canvas, canvasElement }: PlayStep) {
  const button = canvas.getByRole('button', { name: 'Tap to talk' })
  const drawing = button.getBoundingClientRect()
  const eyes = findEyes(canvasElement)

  // Both places are far outside the drawing itself, but inside the room.
  async function readEyesWhenPointingAt(clientX: number) {
    await fireEvent.pointerMove(button, { clientX, clientY: drawing.top })
    await new Promise(function waitForTheHead(resolve) {
      setTimeout(resolve, 900)
    })

    return eyes.getBBox().x
  }

  const eyesAtLeft = await readEyesWhenPointingAt(drawing.left - 200)
  const eyesAtRight = await readEyesWhenPointingAt(drawing.right + 200)

  await expect(eyesAtRight).toBeGreaterThan(eyesAtLeft + 200)
}

function showPreview() {
  return <ListenerPreview />
}

function showInRoom() {
  return <Listener size="lg" style={looks.room} />
}

const looks = StyleSheet.create({
  room: {
    minHeight: 480,
  },
})

export const TalksAboutTheExam: Story = {
  play: talkAboutTheExam,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopWithTheKeyboard,
}

export const LooksAcrossTheRoom: Story = {
  render: showInRoom,
  play: lookAcrossTheRoom,
}

export const FourStates: Story = {
  render: showPreview,
}
