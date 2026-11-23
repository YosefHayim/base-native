import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'

import en from '../en.json'

function ignorePress() {}

const meta = {
  title: 'Button',
  component: Button,
  args: {
    label: en.buttonPrimary,
    onPress: ignorePress,
  },
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Destructive: Story = {
  args: {
    label: en.buttonDestructive,
    variant: 'destructive',
  },
}

export const Outline: Story = {
  args: {
    label: en.buttonOutline,
    variant: 'outline',
  },
}

export const Secondary: Story = {
  args: {
    label: en.buttonSecondary,
    variant: 'secondary',
  },
}

export const Ghost: Story = {
  args: {
    label: en.buttonGhost,
    variant: 'ghost',
  },
}

export const Link: Story = {
  args: {
    label: en.buttonLinkLook,
    variant: 'link',
  },
}

export const Disabled: Story = {
  args: {
    label: en.buttonDisabled,
    isDisabled: true,
  },
}

export const ExtraSmall: Story = {
  args: {
    label: en.buttonExtraSmall,
    size: 'extraSmall',
  },
}

export const Large: Story = {
  args: {
    label: en.buttonLarge,
    size: 'large',
  },
}

export const Icon: Story = {
  args: {
    label: en.buttonIconMark,
    size: 'icon',
  },
}
