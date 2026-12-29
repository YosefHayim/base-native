import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/eclipse.json'
import { EclipseExamples } from '@/examples/ai/eclipse-examples'
import { EclipseShowcase } from '@/examples/ai/eclipse-showcase'
import {
  listenAndRestByItself,
  stopsWithTheKeyboard,
  talkUntilTheFirstWords,
} from '@/stories/steps/talking-picture-steps'

const meta = {
  title: 'Eclipse',
  component: EclipseShowcase,
} satisfies Meta<typeof EclipseShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readRays(canvasElement: HTMLElement): string {
  const rays = canvasElement.querySelector('[role="button"] svg path')

  return rays?.getAttribute('d') ?? ''
}

async function askAboutTheSky(step: PlayStep) {
  const { canvasElement } = step
  const raysAtRest = readRays(canvasElement)

  await expect(raysAtRest).not.toBe('')
  await talkUntilTheFirstWords(step, copy, 'When does')

  await expect(readRays(canvasElement)).not.toBe(raysAtRest)
}

function showPreview() {
  return <EclipseExamples />
}

export const AsksAboutTheSky: Story = {
  play: askAboutTheSky,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopsWithTheKeyboard(copy),
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
