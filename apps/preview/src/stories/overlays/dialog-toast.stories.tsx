import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, screen, waitFor, within } from 'storybook/test'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
} from 'touchmade/alert-dialog'
import { Button } from 'touchmade/button'
import { CommandDialog } from 'touchmade/command'
import { Dialog } from 'touchmade/dialog'
import { Toaster, toast } from 'touchmade/toast'

import copy from '@/copy/dialog.json'

const TOAST_WORDS = 'Saved'

interface ToastFromDialogProps {
  message: string
}

function keepOpen() {}

function saveName() {
  toast.success(TOAST_WORDS, { id: 'saved', duration: null })
}

function ToastFromDialog({ message }: ToastFromDialogProps) {
  return (
    <Dialog
      closeLabel={copy.close}
      open
      description={message}
      title={copy.cardTitle}
      onOpenChange={keepOpen}
    >
      <Button label={copy.cancel} variant="outline" onPress={keepOpen} />
      <Button label={copy.save} onPress={saveName} />
      <Toaster />
    </Dialog>
  )
}

const meta = {
  title: 'Dialog with a toast',
  component: ToastFromDialog,
  args: { message: copy.message },
  parameters: {
    layout: 'fullscreen',
    viewport: {
      options: {
        smallPhone: {
          name: 'Small phone',
          styles: { width: '320px', height: '568px' },
        },
        smallPhoneAboveKeyboard: {
          name: 'Small phone above its keyboard',
          styles: { width: '320px', height: '308px' },
        },
        phone: {
          name: 'Phone',
          styles: { width: '390px', height: '844px' },
        },
        phoneAboveKeyboard: {
          name: 'Phone above its keyboard',
          styles: { width: '390px', height: '508px' },
        },
        computer: {
          name: 'Computer',
          styles: { width: '1280px', height: '800px' },
        },
      },
    },
  },
} satisfies Meta<typeof ToastFromDialog>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isOver(first: DOMRect, second: DOMRect) {
  return (
    first.left < second.right &&
    first.right > second.left &&
    first.top < second.bottom &&
    first.bottom > second.top
  )
}

async function neverCoverTheButtons({ userEvent }: PlayStep) {
  const dialog = within(await screen.findByRole('dialog'))
  const saveButton = dialog.getByRole('button', { name: copy.save })

  await waitFor(async function showTheDialog() {
    await expect(saveButton).toBeVisible()
  })

  await userEvent.click(saveButton)

  await waitFor(async function showTheToastClearOfTheButtons() {
    const shownToast = dialog.getByRole('alert')
    const toastPlace = shownToast.getBoundingClientRect()

    await expect(shownToast).toBeVisible()
    await expect(toastPlace.top).toBeGreaterThanOrEqual(0)
    await expect(toastPlace.bottom).toBeLessThanOrEqual(window.innerHeight)

    for (const name of [copy.close, copy.cancel, copy.save]) {
      const [button] = dialog.getAllByRole('button', { name })
      const buttonPlace = button?.getBoundingClientRect() ?? new DOMRect()

      await expect(buttonPlace.width).toBeGreaterThan(0)
      await expect(isOver(toastPlace, buttonPlace)).toBe(false)
    }
  })

  toast.dismiss()
}

const WINDOW_TITLE = 'Your order'

const styles = StyleSheet.create({
  roomForTheRing: {
    padding: 8,
  },
})

function ToastFromAlertDialog() {
  return (
    <>
      <Toaster />
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>{WINDOW_TITLE}</AlertDialogTitle>
          <Button label={copy.save} onPress={saveName} />
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

function ToastFromCommandDialog() {
  return (
    <>
      <Toaster />
      <CommandDialog
        open
        description={copy.message}
        title={WINDOW_TITLE}
        onOpenChange={keepOpen}
      >
        <View style={styles.roomForTheRing}>
          <Button label={copy.save} onPress={saveName} />
        </View>
      </CommandDialog>
    </>
  )
}

async function showInFrontOfTheWindow({ userEvent }: PlayStep) {
  const saveButton = await screen.findByRole('button', { name: copy.save })

  await userEvent.click(saveButton)

  await waitFor(async function standsInFrontAndClearOfTheButton() {
    const toastWords = screen.getByText(TOAST_WORDS)
    const wordsPlace = toastWords.getBoundingClientRect()
    const buttonPlace = saveButton.getBoundingClientRect()
    const elementInFront = document.elementFromPoint(
      wordsPlace.left + wordsPlace.width / 2,
      wordsPlace.top + wordsPlace.height / 2,
    )

    await expect(toastWords).toBeVisible()
    await expect(elementInFront).toHaveTextContent(TOAST_WORDS)
    await expect(isOver(wordsPlace, buttonPlace)).toBe(false)
  })

  toast.dismiss()
}

export const ToastOfTheAppInAnAlertDialog: Story = {
  render: ToastFromAlertDialog,
  play: showInFrontOfTheWindow,
}

export const ToastOfTheAppInACommandDialog: Story = {
  render: ToastFromCommandDialog,
  play: showInFrontOfTheWindow,
}

export const SmallPhone: Story = {
  globals: { viewport: { value: 'smallPhone' } },
  play: neverCoverTheButtons,
}

export const SmallPhoneAboveKeyboard: Story = {
  globals: { viewport: { value: 'smallPhoneAboveKeyboard' } },
  play: neverCoverTheButtons,
}

export const Phone: Story = {
  globals: { viewport: { value: 'phone' } },
  play: neverCoverTheButtons,
}

export const PhoneAboveKeyboard: Story = {
  globals: { viewport: { value: 'phoneAboveKeyboard' } },
  play: neverCoverTheButtons,
}

export const Computer: Story = {
  globals: { viewport: { value: 'computer' } },
  play: neverCoverTheButtons,
}

export const TallDialogOnASmallPhone: Story = {
  args: { message: `${copy.message} `.repeat(9) },
  globals: { viewport: { value: 'smallPhone' } },
  play: neverCoverTheButtons,
}
