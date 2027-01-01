import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import {
  listenAndRestByItself,
  stopsWithTheKeyboard,
  talkUntilTheFirstWords,
} from '@/stories/steps/talking-picture-steps'
import { SandPlateExamples } from './examples'
import { SandPlateShowcase } from './showcase'
import copy from './words.json'

const meta = {
  title: 'Sand plate',
  component: SandPlateShowcase,
} satisfies Meta<typeof SandPlateShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readSand(canvasElement: HTMLElement): string {
  const paths = canvasElement.querySelectorAll('[role="button"] svg path')
  const texts = Array.from(paths, function readText(path) {
    return path.getAttribute('d')
  })

  return texts.join('')
}

async function askForTheNote(step: PlayStep) {
  const { canvasElement } = step
  const sandAtRest = readSand(canvasElement)

  await talkUntilTheFirstWords(step, copy, 'I tapped my')

  await expect(readSand(canvasElement)).not.toBe(sandAtRest)
}

function showPreview() {
  return <SandPlateExamples />
}

export const AsksForTheNote: Story = {
  play: askForTheNote,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopsWithTheKeyboard(copy),
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
