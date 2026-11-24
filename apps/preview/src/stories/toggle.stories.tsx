import type { Meta, StoryObj } from '@storybook/react-native'
import { Toggle } from 'base-native/toggle'

import copy from '@/copy/toggle.json'

const meta = {
  title: 'Toggle',
  component: Toggle,
  args: {
    children: copy.controlledLabel,
  },
} satisfies Meta<typeof Toggle>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const On: Story = {
  args: {
    defaultPressed: true,
  },
}

export const Outline: Story = {
  args: {
    children: copy.outlineLabel,
    variant: 'outline',
  },
}

export const Small: Story = {
  args: {
    size: 'sm',
  },
}

export const Large: Story = {
  args: {
    size: 'lg',
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}
