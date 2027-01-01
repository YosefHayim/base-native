import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/folded-paper.json'
import { FoldedPaperExamples } from '@/examples/ai/folded-paper-examples'
import { FoldedPaperShowcase } from '@/examples/ai/folded-paper-showcase'
import {
  listenAndRestByItself,
  stopsWithTheKeyboard,
  talkUntilTheFirstWords,
} from '@/stories/steps/talking-picture-steps'

const meta = {
  title: 'Folded paper',
  component: FoldedPaperShowcase,
} satisfies Meta<typeof FoldedPaperShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readPaper(canvasElement: HTMLElement): string {
  const paper = canvasElement.querySelector(
    '[role="button"] svg path:nth-of-type(2)',
  )

  return paper?.getAttribute('d') ?? ''
}

async function askAboutTheParty(step: PlayStep) {
  const { canvasElement } = step
  const flatPaper = readPaper(canvasElement)

  await talkUntilTheFirstWords(step, copy, 'What do we')

  await expect(readPaper(canvasElement)).not.toBe(flatPaper)
}

function showPreview() {
  return <FoldedPaperExamples />
}

export const AsksAboutTheParty: Story = {
  play: askAboutTheParty,
}

export const StoppedWithTheKeyboard: Story = {
  play: stopsWithTheKeyboard(copy),
}

export const ListensWithoutTheApp: Story = {
  render: showPreview,
  play: listenAndRestByItself,
}
