import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet } from 'react-native'
import { expect, fireEvent } from 'storybook/test'
import { Listener } from 'touchmade/listener'

import copy from '@/copy/listener.json'
import { ListenerExamples } from '@/examples/ai/listener-examples'
import { ListenerShowcase } from '@/examples/ai/listener-showcase'
import {
  stopsWithTheKeyboard,
  talkUntilTheFirstWords,
} from '@/stories/steps/talking-picture-steps'
import { wait } from '@/stories/steps/wait'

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

async function talkAboutTheExam(step: PlayStep) {
  await talkUntilTheFirstWords(step, copy, 'I keep mixing')
}

async function lookAcrossTheRoom({ canvas, canvasElement }: PlayStep) {
  const button = canvas.getByRole('button', { name: 'Tap to talk' })
  const drawing = button.getBoundingClientRect()
  const eyes = findEyes(canvasElement)

  // Both places are far outside the drawing itself, but inside the room.
  async function readEyesWhenPointingAt(clientX: number) {
    await fireEvent.pointerMove(button, { clientX, clientY: drawing.top })
    await wait(900)

    return eyes.getBBox().x
  }

  const eyesAtLeft = await readEyesWhenPointingAt(drawing.left - 200)
  const eyesAtRight = await readEyesWhenPointingAt(drawing.right + 200)

  await expect(eyesAtRight).toBeGreaterThan(eyesAtLeft + 200)
}

function showPreview() {
  return <ListenerExamples />
}

function showInRoom() {
  return <Listener size="lg" style={styles.room} />
}

const styles = StyleSheet.create({
  room: {
    minHeight: 480,
  },
})

export const TalksAboutTheExam: Story = {
  play: talkAboutTheExam,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopsWithTheKeyboard(copy),
}

export const LooksAcrossTheRoom: Story = {
  render: showInRoom,
  play: lookAcrossTheRoom,
}

export const FourStates: Story = {
  render: showPreview,
}
