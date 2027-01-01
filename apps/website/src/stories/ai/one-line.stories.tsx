import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/one-line.json'
import { OneLineExamples } from '@/examples/ai/one-line-examples'
import { OneLineShowcase } from '@/examples/ai/one-line-showcase'
import {
  listenAndRestByItself,
  stopsWithTheKeyboard,
  talkUntilTheFirstWords,
} from '@/stories/steps/talking-picture-steps'

const meta = {
  title: 'One line',
  component: OneLineShowcase,
} satisfies Meta<typeof OneLineShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readLine(canvasElement: HTMLElement): string {
  const line = canvasElement.querySelector('[role="button"] svg path')

  return line?.getAttribute('d') ?? ''
}

async function writeTheCard(step: PlayStep) {
  const { canvasElement } = step
  const lineAtRest = readLine(canvasElement)

  await talkUntilTheFirstWords(step, copy, 'Thank Miriam')

  await expect(readLine(canvasElement)).not.toBe(lineAtRest)
}

function showPreview() {
  return <OneLineExamples />
}

export const WritesTheCard: Story = {
  play: writeTheCard,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopsWithTheKeyboard(copy),
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
