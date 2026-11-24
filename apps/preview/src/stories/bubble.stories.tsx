import type { Meta, StoryObj } from '@storybook/react-native'

import { BubblePreview } from '@/pages/bubble-preview'

const meta = {
  title: 'Bubble',
  component: BubblePreview,
} satisfies Meta<typeof BubblePreview>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}
