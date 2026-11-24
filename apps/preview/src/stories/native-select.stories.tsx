import type { Meta, StoryObj } from '@storybook/react-native'

import { NativeSelectPreview } from '@/pages/native-select-preview'

const meta = {
  title: 'Native select',
  component: NativeSelectPreview,
} satisfies Meta<typeof NativeSelectPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = {
  args: {
    size: 'sm',
  },
}

export const Invalid: Story = {
  args: {
    invalid: true,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}
