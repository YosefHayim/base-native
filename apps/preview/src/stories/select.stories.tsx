import type { Meta, StoryObj } from '@storybook/react-native'

import { SelectPreview } from '@/pages/select-preview'

const meta = {
  title: 'Select',
  component: SelectPreview,
  args: {
    position: 'item-aligned',
    size: 'default',
  },
} satisfies Meta<typeof SelectPreview>

export default meta

type Story = StoryObj<typeof meta>

export const ItemAligned: Story = {}

export const Small: Story = {
  args: {
    size: 'sm',
  },
}

export const Popper: Story = {
  args: {
    position: 'popper',
  },
}
