import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/dot.json'
import { DotPreview } from '@/pages/dot-preview'

const meta = {
  title: 'Dot',
  component: DotPreview,
} satisfies Meta<typeof DotPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheSizes({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.sizesTitle)).toBeVisible()
  await expect(canvas.getByText(copy.extraLarge)).toBeVisible()
}

export const Default: Story = {
  play: showTheSizes,
}
