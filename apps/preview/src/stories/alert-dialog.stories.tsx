import type { Meta, StoryObj } from '@storybook/react-native'

import { AlertDialogPreview } from '@/pages/alert-dialog-preview'

const meta = {
  title: 'Alert dialog',
  component: AlertDialogPreview,
  args: {
    defaultOpen: false,
    size: 'default',
    actionVariant: 'default',
  },
} satisfies Meta<typeof AlertDialogPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Closed: Story = {}

export const Open: Story = {
  args: {
    defaultOpen: true,
  },
}

export const Small: Story = {
  args: {
    defaultOpen: true,
    size: 'sm',
  },
}

export const Destructive: Story = {
  args: {
    defaultOpen: true,
    actionVariant: 'destructive',
  },
}

export const Outline: Story = {
  args: {
    defaultOpen: true,
    actionVariant: 'outline',
  },
}
