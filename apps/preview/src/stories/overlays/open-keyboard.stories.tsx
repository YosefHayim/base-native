import type { Meta, StoryObj } from '@storybook/react-native'
import { Dimensions, Keyboard, Platform, TextInput, View } from 'react-native'
import { expect, screen, spyOn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { Sheet, SheetContent, SheetFooter } from 'touchmade/sheet'
import { StepTray } from 'touchmade/step-tray'
import { Toaster, toast } from 'touchmade/toast'

const KEYBOARD_HEIGHT = 300
const BUTTON_LABEL = 'Send'
const TOAST_TITLE = 'Draft saved'

function SheetWithAButton() {
  return (
    <Sheet defaultOpen>
      <SheetContent label="Message">
        <SheetFooter>
          <Button entrance="none" label={BUTTON_LABEL} />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

const meta = {
  title: 'Opened over the keyboard',
  component: SheetWithAButton,
  parameters: { layout: 'fullscreen' },
  // The browser plays an Android phone whose keyboard was open before. It opens
  // no second time, so nothing tells what opens now.
  beforeEach() {
    const browser = Platform.OS

    Platform.OS = 'android'
    spyOn(Keyboard, 'isVisible').mockReturnValue(true)
    // A browser has neither of these two.
    Object.assign(Keyboard, { metrics: readKeyboardPlace })
    Object.assign(TextInput.State, { currentlyFocusedInput: findNoField })

    return function putBrowserBack() {
      toast.dismiss()
      Platform.OS = browser
    }
  },
} satisfies Meta<typeof SheetWithAButton>

export default meta

type Story = StoryObj<typeof meta>

function findNoField() {
  return null
}

function readKeyboardPlace() {
  const { width, height } = Dimensions.get('screen')

  return {
    screenX: 0,
    screenY: height - KEYBOARD_HEIGHT,
    width,
    height: KEYBOARD_HEIGHT,
  }
}

function expectAboveTheKeyboard(shown: HTMLElement) {
  const { bottom } = shown.getBoundingClientRect()
  const keyboardTop = window.innerHeight - KEYBOARD_HEIGHT

  expect(bottom).toBeLessThanOrEqual(keyboardTop)
  expect(bottom).toBeGreaterThan(keyboardTop - 100)
}

async function buttonStandsAboveTheKeyboard() {
  const button = await screen.findByRole('button', { name: BUTTON_LABEL })

  await waitFor(function hasArrived() {
    expectAboveTheKeyboard(button)
  })
}

export const SheetAboveTheKeyboard: Story = {
  play: buttonStandsAboveTheKeyboard,
}

function TrayWithAButton() {
  const steps = [{ id: 'note', title: 'A note', buttonLabel: BUTTON_LABEL }]

  return <StepTray defaultOpen steps={steps} />
}

export const StepTrayAboveTheKeyboard: Story = {
  render: TrayWithAButton,
  play: buttonStandsAboveTheKeyboard,
}

function PageWithAToaster() {
  return (
    <View style={{ height: window.innerHeight }}>
      <Toaster />
    </View>
  )
}

async function toastStandsAboveTheKeyboard() {
  toast.success(TOAST_TITLE, { duration: null })

  const shownToast = await screen.findByRole('alert')

  await waitFor(function hasArrived() {
    expectAboveTheKeyboard(shownToast)
  })
}

export const ToastAboveTheKeyboard: Story = {
  render: PageWithAToaster,
  play: toastStandsAboveTheKeyboard,
}
