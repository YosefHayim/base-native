import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/alert-dialog.json'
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

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openAndCancel({ userEvent }: PlayStep) {
  const trigger = screen.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await waitFor(async function showTheTitle() {
    await expect(screen.getByText(copy.dialogTitle)).toBeVisible()
  })

  const cancel = screen.getByRole('button', { name: copy.cancel })

  await userEvent.click(cancel)

  await waitFor(async function hideTheTitle() {
    await expect(screen.queryByText(copy.dialogTitle)).toBeNull()
  })
}

export const Closed: Story = {
  play: openAndCancel,
}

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
