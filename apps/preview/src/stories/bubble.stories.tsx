import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/bubble.json'
import { BubblePreview } from '@/pages/bubble-preview'

const meta = {
  title: 'Bubble',
  component: BubblePreview,
} satisfies Meta<typeof BubblePreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showBothMessages({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.startMessage)).toBeVisible()
  await expect(canvas.getByText(copy.endMessage)).toBeVisible()
}

export const Composed: Story = {
  play: showBothMessages,
}
