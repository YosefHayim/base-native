import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/compass-field.json'
import { CompassFieldExamples } from '@/examples/ai/compass-field-examples'
import { CompassFieldShowcase } from '@/examples/ai/compass-field-showcase'
import {
  listenAndRestByItself,
  stopsWithTheKeyboard,
  talkUntilTheFirstWords,
} from '@/stories/steps/talking-picture-steps'

const meta = {
  title: 'Compass field',
  component: CompassFieldShowcase,
} satisfies Meta<typeof CompassFieldShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readNeedles(canvasElement: HTMLElement): string {
  const needles = canvasElement.querySelector('[role="button"] svg path')

  return needles?.getAttribute('d') ?? ''
}

async function askForTheWay(step: PlayStep) {
  const { canvasElement } = step
  const needlesAtRest = readNeedles(canvasElement)

  await talkUntilTheFirstWords(step, copy, 'Which way is')

  await expect(readNeedles(canvasElement)).not.toBe(needlesAtRest)
}

function showPreview() {
  return <CompassFieldExamples />
}

export const AsksForTheWay: Story = {
  play: askForTheWay,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopsWithTheKeyboard(copy),
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
