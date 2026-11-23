import type { Meta, StoryObj } from '@storybook/react-native'
import { Badge } from 'base-native/badge'

import copy from '@/copy/badge.json'

const meta = {
  title: 'Badge',
  component: Badge,
  args: {
    children: copy.defaultLabel,
  },
} satisfies Meta<typeof Badge>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Secondary: Story = {
  args: {
    children: copy.secondaryLabel,
    variant: 'secondary',
  },
}

export const Destructive: Story = {
  args: {
    children: copy.destructiveLabel,
    variant: 'destructive',
  },
}

export const Outline: Story = {
  args: {
    children: copy.outlineLabel,
    variant: 'outline',
  },
}

export const Ghost: Story = {
  args: {
    children: copy.ghostLabel,
    variant: 'ghost',
  },
}

export const Link: Story = {
  args: {
    children: copy.linkLabel,
    variant: 'link',
  },
}
