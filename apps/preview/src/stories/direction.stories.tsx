import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/direction.json'
import { DirectionPreview } from '@/pages/direction-preview'

const meta = {
  title: 'Direction',
  component: DirectionPreview,
} satisfies Meta<typeof DirectionPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheReadingChoices({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.sampleLine)).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.rightToLeft }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.leftToRight }),
  ).toBeVisible()
}

export const Default: Story = {
  play: showTheReadingChoices,
}
