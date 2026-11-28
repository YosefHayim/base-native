import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/file-icon.json'
import { FileIconPreview } from '@/pages/file-icon-preview'

const meta = {
  title: 'File icon',
  component: FileIconPreview,
} satisfies Meta<typeof FileIconPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheFileIcons({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.tonesTitle)).toBeVisible()
  await expect(canvas.getByText(copy.sizesTitle)).toBeVisible()
  await expect(canvas.getByText(copy.kindsName)).toBeVisible()
}

export const Sizes: Story = {
  play: showTheFileIcons,
}
