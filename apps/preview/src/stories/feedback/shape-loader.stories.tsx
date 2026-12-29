import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/shape-loader.json'
import { ShapeLoaderExamples } from '@/examples/feedback/shape-loader-examples'

const meta = {
  title: 'Shape loader',
  component: ShapeLoaderExamples,
} satisfies Meta<typeof ShapeLoaderExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function finishTheWait({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('status', { name: copy.smallLabel }),
  ).toBeVisible()
  await expect(canvas.queryByRole('status', { name: 'Done' })).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: copy.finish }))

  const finished = canvas.getByRole('status', { name: 'Done' })

  await waitFor(async function drawsTheCheck() {
    await expect(finished.querySelectorAll('path')).toHaveLength(2)
  })

  await userEvent.click(canvas.getByRole('button', { name: copy.restart }))

  await waitFor(async function goesOnWithoutTheCheck() {
    await expect(finished.querySelectorAll('path')).toHaveLength(1)
  })
}

export const EndsWithACheck: Story = {
  play: finishTheWait,
}
