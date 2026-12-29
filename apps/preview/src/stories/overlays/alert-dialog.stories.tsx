import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/alert-dialog.json'
import { AlertDialogExamples } from '@/examples/overlays/alert-dialog-examples'

const meta = {
  title: 'Alert dialog',
  component: AlertDialogExamples,
  args: {
    defaultOpen: false,
    size: 'md',
    actionVariant: 'primary',
    layout: 'stacked',
  },
} satisfies Meta<typeof AlertDialogExamples>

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

export const WarningHorizontal: Story = {
  args: {
    defaultOpen: true,
    layout: 'horizontal',
    dialogTitle: copy.warningTitle,
    dialogDescription: copy.warningDescription,
    actionLabel: copy.warningAction,
  },
}

async function confirmAndClose({ userEvent }: PlayStep) {
  await waitFor(async function showTheTitle() {
    await expect(screen.getByText(copy.destructiveTitle)).toBeVisible()
  })

  const confirmButton = screen.getByRole('button', { name: copy.confirm })

  await userEvent.click(confirmButton)

  await waitFor(async function hideTheTitle() {
    await expect(screen.queryByText(copy.destructiveTitle)).toBeNull()
  })
}

export const DestructiveHorizontal: Story = {
  args: {
    defaultOpen: true,
    layout: 'horizontal',
    actionVariant: 'destructive',
    dialogTitle: copy.destructiveTitle,
    dialogDescription: copy.destructiveDescription,
    actionLabel: copy.confirm,
  },
  play: confirmAndClose,
}
