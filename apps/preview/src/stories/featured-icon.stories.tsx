import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/featured-icon.json'
import { FeaturedIconPreview } from '@/pages/featured-icon-preview'

const meta = {
  title: 'Featured icon',
  component: FeaturedIconPreview,
} satisfies Meta<typeof FeaturedIconPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const SAMPLE_NAMES = [
  copy.small,
  copy.medium,
  copy.large,
  copy.extraLarge,
  copy.light,
  copy.dark,
  copy.outline,
]

async function showTheIcons({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.sizesTitle)).toBeVisible()
  await expect(canvas.getByText(copy.tonesTitle)).toBeVisible()

  for (const name of SAMPLE_NAMES) {
    await expect(canvas.getByText(name)).toBeVisible()
  }
}

export const Default: Story = {
  play: showTheIcons,
}
