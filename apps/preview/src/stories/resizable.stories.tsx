import type { Meta, StoryObj } from '@storybook/react-native'

import { ResizablePreview } from '@/pages/resizable-preview'

const meta = {
  title: 'Resizable',
  component: ResizablePreview,
} satisfies Meta<typeof ResizablePreview>

export default meta

type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}
