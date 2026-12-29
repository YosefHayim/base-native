import type { Meta, StoryObj } from '@storybook/react-native'

import { FloatingButtonExamples } from '@/pages/floating-button-examples'

const meta = {
  title: 'Floating button',
  component: FloatingButtonExamples,
} satisfies Meta<typeof FloatingButtonExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
