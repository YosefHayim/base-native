import type { Meta, StoryObj } from '@storybook/react-native'

import { BubbleExamples } from '@/examples/chat/bubble-examples'

const meta = {
  title: 'Bubble',
  component: BubbleExamples,
} satisfies Meta<typeof BubbleExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}
