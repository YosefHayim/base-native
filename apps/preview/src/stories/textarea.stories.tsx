import type { Meta, StoryObj } from '@storybook/react-native'
import { Textarea } from 'base-native/textarea'

import copy from '@/copy/textarea.json'

const meta = {
  title: 'Textarea',
  component: Textarea,
  args: {
    placeholder: copy.placeholder,
  },
} satisfies Meta<typeof Textarea>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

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
