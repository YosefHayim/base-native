import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/lesson-path.json'
import { LessonPathShowcase } from '@/examples/play/lesson-path-showcase'

const meta = {
  title: 'Lesson path',
  component: LessonPathShowcase,
} satisfies Meta<typeof LessonPathShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

function findStep(canvas: Canvas, words: string) {
  return canvas.getByRole('button', { name: words })
}

async function walkToTheEnd({ canvas, userEvent }: PlayStep) {
  await expect(findStep(canvas, 'Long and short, 7 min, locked')).toBeDisabled()

  await userEvent.click(findStep(canvas, 'First melody, Test, 8 notes, next'))
  await expect(canvas.getByText('3 of 6 steps walked')).toBeVisible()
  await expect(
    findStep(canvas, 'First melody, Test, 8 notes, done'),
  ).toBeEnabled()

  await userEvent.click(
    await canvas.findByRole('button', { name: 'Long and short, 7 min, next' }),
  )
  await userEvent.click(
    findStep(canvas, 'A song to keep, Sheet music, 1 page, next'),
  )
  await userEvent.click(findStep(canvas, 'Rests, 5 min, next'))

  await expect(canvas.getByText(copy.showcaseEnd)).toBeVisible()
}

async function aDoneStepWalksNowhere({ canvas, userEvent }: PlayStep) {
  await userEvent.click(findStep(canvas, 'The treble clef, 6 min, done'))
  await expect(canvas.getByText('2 of 6 steps walked')).toBeVisible()
}

export const WalkToTheEnd: Story = { play: walkToTheEnd }

export const DoneStepWalksNowhere: Story = { play: aDoneStepWalksNowhere }
