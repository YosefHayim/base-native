import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from 'base-native/sheet'
import { Toaster, toast } from 'base-native/toast'
import {
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  Platform,
  StatusBar,
  Text,
  TextInput,
} from 'react-native'
import { expect, screen, spyOn, waitFor, within } from 'storybook/test'

import copy from '@/copy/dialog.json'

const STATUS_BAR = 40
const GESTURE_BAR = 48
const KEYBOARD = 300

interface SheetOnAndroidProps {
  side: 'top' | 'right' | 'bottom' | 'left'
  hasFooter: boolean
}

function saveNote() {
  toast.success('Saved', { id: 'saved', duration: null })
}

function SheetOnAndroid({ side, hasFooter }: SheetOnAndroidProps) {
  return (
    <Sheet defaultOpen>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>{copy.cardTitle}</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <Text>{copy.message}</Text>
          <Button entrance="none" label={copy.save} onPress={saveNote} />
        </SheetBody>
        {hasFooter && (
          <SheetFooter>
            <Button entrance="none" label={copy.cancel} onPress={saveNote} />
          </SheetFooter>
        )}
        <Toaster />
      </SheetContent>
    </Sheet>
  )
}

const meta = {
  title: 'Sheet and dialog on an Android phone',
  component: SheetOnAndroid,
  args: { side: 'bottom', hasFooter: true },
  parameters: { layout: 'fullscreen' },
  // The browser plays an Android phone whose modal reaches under both bars.
  beforeEach() {
    const screenSize = Dimensions.get('window')
    const windowSize = {
      ...screenSize,
      height: screenSize.height - STATUS_BAR - GESTURE_BAR,
    }
    const browser = Platform.OS

    Platform.OS = 'android'
    StatusBar.currentHeight = STATUS_BAR
    spyOn(Dimensions, 'get').mockImplementation(function readSize(place) {
      if (place == 'screen') {
        return screenSize
      }

      return windowSize
    })

    return function putBrowserBack() {
      toast.dismiss()
      Platform.OS = browser
      StatusBar.currentHeight = undefined
    }
  },
} satisfies Meta<typeof SheetOnAndroid>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readPlace(name: string) {
  const [button] = screen.getAllByRole('button', { name })

  if (button == null) {
    throw new Error(`Expected a button named ${name}`)
  }

  return button.getBoundingClientRect()
}

async function footerStandsAboveTheGestureBar() {
  await screen.findByRole('dialog')

  await waitFor(function hasArrived() {
    expect(readPlace(copy.cancel).bottom).toBeLessThanOrEqual(
      window.innerHeight - GESTURE_BAR,
    )
    expect(readPlace(copy.cancel).bottom).toBeGreaterThan(
      window.innerHeight - GESTURE_BAR - 60,
    )
  })
}

async function titleStandsBelowTheClock() {
  const sheet = within(await screen.findByRole('dialog'))
  const title = sheet.getByRole('heading')

  await waitFor(function hasArrived() {
    const titleTop = title.getBoundingClientRect().top

    expect(titleTop).toBeGreaterThanOrEqual(STATUS_BAR)
    expect(titleTop).toBeLessThan(STATUS_BAR + 60)
  })
}

async function sideStaysClearOfBothBars() {
  await titleStandsBelowTheClock()
  await footerStandsAboveTheGestureBar()
}

async function toastStandsAboveTheGestureBar({ userEvent }: PlayStep) {
  const modal = within(await screen.findByRole('dialog'))
  const saveButton = modal.getByRole('button', { name: copy.save })

  await waitFor(function hasArrived() {
    expect(saveButton).toBeVisible()
  })
  await userEvent.click(saveButton)

  await waitFor(function isClear() {
    const toastPlace = modal.getByRole('alert').getBoundingClientRect()

    expect(toastPlace.top).toBeGreaterThan(
      window.innerHeight - GESTURE_BAR - 100,
    )
    expect(toastPlace.bottom).toBeLessThanOrEqual(
      window.innerHeight - GESTURE_BAR,
    )
  })
}

async function footerStandsAboveTheKeyboard() {
  await screen.findByRole('dialog')

  await waitFor(function hasArrived() {
    const { bottom } = readPlace(copy.cancel)

    expect(bottom).toBeLessThanOrEqual(window.innerHeight - KEYBOARD)
    expect(bottom).toBeGreaterThan(window.innerHeight - KEYBOARD - 60)
  })
}

function findNoField() {
  return null
}

function showKeyboard() {
  const keyboardComes: KeyboardEvent = {
    duration: 0,
    easing: 'keyboard',
    endCoordinates: {
      screenX: 0,
      screenY: Dimensions.get('screen').height - KEYBOARD,
      width: 0,
      height: KEYBOARD,
    },
  }

  // A phone tells which field is focused, a browser has no such function.
  Object.assign(TextInput.State, { currentlyFocusedInput: findNoField })

  spyOn(Keyboard, 'addListener').mockImplementation(
    function showKeyboardAtOnce(eventName, answer) {
      if (eventName == 'keyboardDidShow') {
        answer(keyboardComes)
      }

      return { remove() {} }
    },
  )
}

export const BottomSheetFooter: Story = {
  play: footerStandsAboveTheGestureBar,
}

export const LeftSheet: Story = {
  args: { side: 'left' },
  play: sideStaysClearOfBothBars,
}

export const RightSheet: Story = {
  args: { side: 'right' },
  play: sideStaysClearOfBothBars,
}

export const TopSheet: Story = {
  args: { side: 'top' },
  play: titleStandsBelowTheClock,
}

export const ToastInASheetWithoutFooter: Story = {
  args: { hasFooter: false },
  play: toastStandsAboveTheGestureBar,
}

export const BottomSheetAboveTheKeyboard: Story = {
  beforeEach: showKeyboard,
  play: footerStandsAboveTheKeyboard,
}

export const SideSheetAboveTheKeyboard: Story = {
  args: { side: 'right' },
  beforeEach: showKeyboard,
  play: footerStandsAboveTheKeyboard,
}

function DialogOnAndroid() {
  return (
    <Dialog
      closeLabel={copy.close}
      open
      description={copy.message}
      title={copy.cardTitle}
      onOpenChange={saveNote}
    >
      <Button label={copy.save} onPress={saveNote} />
      <Toaster />
    </Dialog>
  )
}

export const ToastFromADialog: Story = {
  render: DialogOnAndroid,
  play: toastStandsAboveTheGestureBar,
}
