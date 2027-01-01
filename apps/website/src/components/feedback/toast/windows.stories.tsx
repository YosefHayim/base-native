import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Modal, View } from 'react-native'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { Dialog } from 'touchmade/dialog'
import { Sheet, SheetContent, SheetFooter, SheetTitle } from 'touchmade/sheet'
import { Toaster, toast } from 'touchmade/toast'

const TOAST_WORDS = 'Saved'
const SHEET_TITLE = 'Your order'
const STAY_MILLISECONDS = 2000

function keepOpen() {}

function saveForGood() {
  toast.success(TOAST_WORDS, { id: 'saved', duration: null })
}

function saveForAWhile() {
  toast.success(TOAST_WORDS, { id: 'saved', duration: STAY_MILLISECONDS })
}

interface SheetWithToastProps {
  position: 'top-center' | 'bottom-center'
}

function SheetWithToast({ position }: SheetWithToastProps) {
  return (
    <Sheet open onOpenChange={keepOpen}>
      <SheetContent>
        <SheetTitle>{SHEET_TITLE}</SheetTitle>
        <Button label="Save" onPress={saveForGood} />
        <Button label="Last button" onPress={keepOpen} />
        <Toaster position={position} />
      </SheetContent>
    </Sheet>
  )
}

function ToastInSheet() {
  return <SheetWithToast position="bottom-center" />
}

function TopToastInSheet() {
  return <SheetWithToast position="top-center" />
}

function ToastInSheetWithFooter() {
  return (
    <Sheet open onOpenChange={keepOpen}>
      <SheetContent>
        <SheetTitle>{SHEET_TITLE}</SheetTitle>
        <Button label="Save" onPress={saveForGood} />
        <Button label="Last button" onPress={keepOpen} />
        <SheetFooter>
          <Button label="Footer button" onPress={keepOpen} />
        </SheetFooter>
        <Toaster />
      </SheetContent>
    </Sheet>
  )
}

function ToastUnderADialog() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  function openDialog() {
    setIsDialogOpen(true)
  }

  return (
    <View>
      <Button label="Save" onPress={saveForAWhile} />
      <Button label="Open" onPress={openDialog} />
      <Toaster />
      <Dialog
        closeLabel="Close"
        description="Anyone with the link can read it."
        open={isDialogOpen}
        title="Share"
        onOpenChange={setIsDialogOpen}
      >
        <Button label="Done" onPress={keepOpen} />
      </Dialog>
    </View>
  )
}

function ToastInAnAppWindow() {
  const [isWindowOpen, setIsWindowOpen] = useState(false)

  function openWindow() {
    setIsWindowOpen(true)
  }

  return (
    <>
      <Dialog
        closeLabel="Close"
        description="Anyone with the link can read it."
        open
        title="Share"
        onOpenChange={keepOpen}
      >
        <Button label="Open" onPress={openWindow} />
      </Dialog>

      <Modal transparent visible={isWindowOpen}>
        <View testID="app-window">
          <Button label="Save" onPress={saveForGood} />
          <Toaster />
        </View>
      </Modal>
    </>
  )
}

const meta = {
  title: 'Toast between windows',
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

async function pressButton(name: string) {
  const button = await screen.findByRole('button', { name })

  await userEvent.click(button)

  return button
}

export const LastButtonOfASheet: Story = {
  render: ToastInSheet,
  play: async function leavesTheLastButtonFree() {
    await pressButton('Save')

    const lastButton = screen.getByRole('button', { name: 'Last button' })

    await waitFor(async function standsUnderTheLastButton() {
      const shownToast = screen.getByRole('alert')
      const toastPlace = shownToast.getBoundingClientRect()
      const buttonPlace = lastButton.getBoundingClientRect()

      await expect(shownToast).toBeVisible()
      await expect(toastPlace.top).toBeGreaterThanOrEqual(buttonPlace.bottom)
      await expect(toastPlace.bottom).toBeLessThanOrEqual(window.innerHeight)
    })

    toast.dismiss()
  },
}

export const TitleOfASheet: Story = {
  render: TopToastInSheet,
  play: async function leavesTheTitleFree() {
    await pressButton('Save')

    const title = screen.getByText(SHEET_TITLE)
    const lastButton = screen.getByRole('button', { name: 'Last button' })

    await waitFor(async function coversNeither() {
      const shownToast = screen.getByRole('alert')
      const toastPlace = shownToast.getBoundingClientRect()
      const titlePlace = title.getBoundingClientRect()
      const buttonPlace = lastButton.getBoundingClientRect()

      await expect(shownToast).toBeVisible()
      await expect(toastPlace.top).toBeGreaterThanOrEqual(titlePlace.bottom)
      await expect(toastPlace.top).toBeGreaterThanOrEqual(buttonPlace.bottom)
    })

    toast.dismiss()
  },
}

export const BetweenTheButtonsAndTheFooterOfASheet: Story = {
  render: ToastInSheetWithFooter,
  play: async function coversNeitherButtons() {
    await pressButton('Save')

    const lastButton = screen.getByRole('button', { name: 'Last button' })
    const footerButton = screen.getByRole('button', { name: 'Footer button' })

    await waitFor(async function standsBetweenThem() {
      const shownToast = screen.getByRole('alert')
      const toastPlace = shownToast.getBoundingClientRect()
      const lastPlace = lastButton.getBoundingClientRect()
      const footerPlace = footerButton.getBoundingClientRect()

      await expect(shownToast).toBeVisible()
      await expect(toastPlace.top).toBeGreaterThanOrEqual(lastPlace.bottom)
      await expect(toastPlace.bottom).toBeLessThanOrEqual(footerPlace.top)
    })

    toast.dismiss()
  },
}

export const KeepsItsTimeWhenADialogOpens: Story = {
  render: ToastUnderADialog,
  play: async function leavesAfterItsOwnTime() {
    await pressButton('Save')

    await new Promise(function wait(done) {
      setTimeout(done, 1300)
    })

    await pressButton('Open')

    await screen.findByRole('dialog')

    await waitFor(async function isStillCalm() {
      const shownToast = screen.getByRole('alert')

      await expect(getComputedStyle(shownToast).opacity).toBe('1')
    })

    await waitFor(
      async function hasLeft() {
        await expect(screen.queryByText(TOAST_WORDS)).toBeNull()
      },
      { timeout: 1500 },
    )
  },
}

export const StaysInTheAppsOwnWindow: Story = {
  render: ToastInAnAppWindow,
  play: async function staysWhereItWasWritten() {
    await pressButton('Open')
    await pressButton('Save')

    const appWindow = screen.getByTestId('app-window')

    await waitFor(async function isInTheAppWindow() {
      await expect(appWindow).toHaveTextContent(TOAST_WORDS)
    })

    toast.dismiss()
  },
}
