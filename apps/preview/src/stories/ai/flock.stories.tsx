import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/flock.json'
import { FlockExamples } from '@/examples/ai/flock-examples'
import { FlockShowcase } from '@/examples/ai/flock-showcase'
import {
  listenAndRestByItself,
  stopsWithTheKeyboard,
  talkUntilTheFirstWords,
} from '@/stories/steps/talking-picture-steps'

const meta = {
  title: 'Flock',
  component: FlockShowcase,
} satisfies Meta<typeof FlockShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readBirds(canvasElement: HTMLElement): string {
  const paths = canvasElement.querySelectorAll('[role="button"] svg path')
  const texts = Array.from(paths, function readPath(path) {
    return path.getAttribute('d') ?? ''
  })

  return texts.join('')
}

async function askAboutTheFerry(step: PlayStep) {
  const { canvasElement } = step
  const birdsAtRest = readBirds(canvasElement)

  await talkUntilTheFirstWords(step, copy, 'When does the last')

  await expect(readBirds(canvasElement)).not.toBe(birdsAtRest)
}

function showPreview() {
  return <FlockExamples />
}

export const AsksAboutTheFerry: Story = {
  play: askAboutTheFerry,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopsWithTheKeyboard(copy),
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
