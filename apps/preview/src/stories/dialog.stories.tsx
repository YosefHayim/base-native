import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'
import { useState } from 'react'
import { expect, screen } from 'storybook/test'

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
        isOpen={isOpen}
        message={en.dialogMessage}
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
