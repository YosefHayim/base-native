import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/flag.json'
import { FlagPreview } from '@/pages/flag-preview'

const meta = {
  title: 'Flag',
  component: FlagPreview,
} satisfies Meta<typeof FlagPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheSamples({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.sizesTitle)).toBeVisible()
  await expect(canvas.getByText(copy.israelRectangleName)).toBeVisible()
  await expect(canvas.getByText(copy.codesName)).toBeVisible()
}

export const Sizes: Story = {
  play: showTheSamples,
}
