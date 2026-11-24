import type { Meta, StoryObj } from '@storybook/react-native'

import { RadioGroupPreview } from '@/pages/radio-group-preview'

const meta = {
  title: 'Radio group',
  component: RadioGroupPreview,
  args: {
    orientation: 'vertical',
  },
} satisfies Meta<typeof RadioGroupPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Vertical: Story = {}

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal',
  },
}
