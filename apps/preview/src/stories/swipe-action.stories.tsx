import type { Meta, StoryObj } from '@storybook/react-native'

import { SwipeActionPreview } from '@/pages/swipe-action-preview'

const meta = {
  title: 'Swipe action',
  component: SwipeActionPreview,
} satisfies Meta<typeof SwipeActionPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
