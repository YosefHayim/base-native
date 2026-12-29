import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/shimmer-text.json'
import { ShimmerTextExamples } from '@/examples/motion/shimmer-text-examples'

const meta = {
  title: 'Shimmer text',
  component: ShimmerTextExamples,
} satisfies Meta<typeof ShimmerTextExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function finishUpload({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.stateFinish }))

  // The light draws the same words again. Still words are there only once.
  await expect(canvas.getAllByText(copy.stateDone)).toHaveLength(1)
  await expect(canvas.queryByText(copy.stateWorking)).toBeNull()
}

async function uploadAgain({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.stateFinish }))
  await userEvent.click(canvas.getByRole('button', { name: copy.stateStart }))

  const shownWords = await canvas.findAllByText(copy.stateWorking)

  await expect(shownWords[0]).toBeVisible()
}

export const Finished: Story = {
  play: finishUpload,
}

export const WorkingAgain: Story = {
  play: uploadAgain,
}
