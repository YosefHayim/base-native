import type { Meta, StoryObj } from '@storybook/react-native'

import { FloatingButtonPreview } from '@/pages/floating-button-preview'

const meta = {
  title: 'Floating button',
  component: FloatingButtonPreview,
} satisfies Meta<typeof FloatingButtonPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
