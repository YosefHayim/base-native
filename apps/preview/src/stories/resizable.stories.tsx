import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/resizable.json'
import { ResizablePreview } from '@/pages/resizable-preview'

const meta = {
  title: 'Resizable',
  component: ResizablePreview,
} satisfies Meta<typeof ResizablePreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showThePanels({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.leadingPanel)).toBeVisible()
  await expect(canvas.getByText(copy.trailingPanel)).toBeVisible()
}

export const Horizontal: Story = {
  play: showThePanels,
}
