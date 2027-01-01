import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/mercury.json'
import { MercuryExamples } from '@/examples/ai/mercury-examples'
import { MercuryShowcase } from '@/examples/ai/mercury-showcase'
import {
  listenAndRestByItself,
  stopsWithTheKeyboard,
  talkUntilTheFirstWords,
} from '@/stories/steps/talking-picture-steps'

const meta = {
  title: 'Mercury',
  component: MercuryShowcase,
} satisfies Meta<typeof MercuryShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readMetal(canvasElement: HTMLElement): string {
  const outline = canvasElement.querySelector('[role="button"] svg g path')

  return outline?.getAttribute('d') ?? ''
}

async function askAboutTheBread(step: PlayStep) {
  const { canvasElement } = step
  const metalAtRest = readMetal(canvasElement)

  await expect(metalAtRest).not.toBe('')
  await talkUntilTheFirstWords(step, copy, 'My bread')

  await expect(readMetal(canvasElement)).not.toBe(metalAtRest)
}

function showPreview() {
  return <MercuryExamples />
}

export const AsksAboutTheBread: Story = {
  play: askAboutTheBread,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopsWithTheKeyboard(copy),
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
