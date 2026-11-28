import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/background-pattern.json'
import { BackgroundPatternPreview } from '@/pages/background-pattern-preview'

const meta = {
  title: 'Background pattern',
  component: BackgroundPatternPreview,
} satisfies Meta<typeof BackgroundPatternPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showThePatterns({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.grid)).toBeVisible()
  await expect(canvas.getByText(copy.dots)).toBeVisible()
  await expect(canvas.getByText(copy.circles)).toBeVisible()
}

export const Default: Story = {
  play: showThePatterns,
}
