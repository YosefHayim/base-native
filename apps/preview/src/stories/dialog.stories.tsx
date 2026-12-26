import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'
import { useState } from 'react'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/dialog.json'

import en from '../en.json'

function DialogStory() {
  const [isOpen, setIsOpen] = useState(true)

  function handleOpenChange(nextIsOpen: boolean) {
    setIsOpen(nextIsOpen)
  }

  function handleOpenPress() {
    setIsOpen(true)
  }

  function handleClosePress() {
    setIsOpen(false)
  }

  return (
    <>
      <Button label={en.dialogOpen} onPress={handleOpenPress} />
      <Dialog
        closeLabel={en.dialogClose}
        open={isOpen}
        description={en.dialogMessage}
        title={en.dialogCardTitle}
        onOpenChange={handleOpenChange}
      >
        <Button
          label={en.dialogCancel}
          variant="outline"
          onPress={handleClosePress}
        />
        <Button label={en.dialogSave} onPress={handleClosePress} />
      </Dialog>
    </>
  )
}

const meta = {
  title: 'Dialog',
  component: DialogStory,
} satisfies Meta<typeof DialogStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function closeAndOpen({ userEvent }: PlayStep) {
  await expect(screen.getByText(en.dialogCardTitle)).toBeVisible()

  const closeButton = screen.getByRole('button', { name: en.dialogClose })

  await userEvent.click(closeButton)

  await expect(screen.queryByText(en.dialogCardTitle)).toBeNull()

  const openButton = screen.getByRole('button', { name: en.dialogOpen })

  await userEvent.click(openButton)

  await expect(screen.getByText(en.dialogCardTitle)).toBeVisible()
}

export const Open: Story = {
  play: closeAndOpen,
}

function HorizontalDialog() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenChange(nextIsOpen: boolean) {
    setIsOpen(nextIsOpen)
  }

  function handleOpenPress() {
    setIsOpen(true)
  }

  function handleClosePress() {
    setIsOpen(false)
  }

  return (
    <>
      <Button label={copy.open} onPress={handleOpenPress} />
      <Dialog
        closeLabel={copy.close}
        open={isOpen}
        layout="horizontal"
        description={copy.message}
        title={copy.cardTitle}
        onOpenChange={handleOpenChange}
      >
        <Button
          label={copy.cancel}
          variant="outline"
          onPress={handleClosePress}
        />
        <Button label={copy.save} onPress={handleClosePress} />
      </Dialog>
    </>
  )
}

async function openThenClose({ userEvent }: PlayStep) {
  const titleOnScreen = screen.queryByText(copy.cardTitle)

  const isTitleMissing = titleOnScreen == null

  if (isTitleMissing) {
    const openButton = screen.getByRole('button', { name: copy.open })

    await userEvent.click(openButton)
  }

  await waitFor(async function showTheTitle() {
    await expect(screen.getByText(copy.cardTitle)).toBeVisible()
  })

  const closeButton = screen.getByRole('button', { name: copy.close })

  await userEvent.click(closeButton)

  await waitFor(async function hideTheTitle() {
    await expect(screen.queryByText(copy.cardTitle)).toBeNull()
  })
}

export const Horizontal: Story = {
  render: HorizontalDialog,
  play: openThenClose,
}
