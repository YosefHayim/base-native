import type { Meta, StoryObj } from '@storybook/react-native'
import { Drawer, DrawerContent } from 'base-native/drawer'
import { FeatureTour } from 'base-native/feature-tour'
import { Sheet, SheetContent } from 'base-native/sheet'
import { ThumbMenu } from 'base-native/thumb-menu'
import { useRef } from 'react'
import {
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
} from 'react-native'
import { expect, fireEvent, screen, spyOn, waitFor } from 'storybook/test'

const STATUS_BAR = 40
const BUTTON_BAR = 48
const KEYBOARD = 300

const looks = StyleSheet.create({
  // Without padding the first and last words show where the bars push them.
  card: {
    padding: 0,
  },
})

const meta = {
  title: 'Bars of an Android phone',
  component: Words,
  // The browser plays an Android phone: its window is the screen without bars.
  beforeEach() {
    const windowSize = Dimensions.get('window')
    const screenSize = {
      ...windowSize,
      height: windowSize.height + STATUS_BAR + BUTTON_BAR,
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
      Platform.OS = browser
      StatusBar.currentHeight = undefined
    }
  },
} satisfies Meta<typeof Words>

export default meta

type Story = StoryObj<typeof meta>

function Words() {
  return <Text testID="words">A few words</Text>
}

function DrawerAtBottom() {
  return (
    <Drawer defaultOpen>
      <DrawerContent style={looks.card}>
        <Words />
      </DrawerContent>
    </Drawer>
  )
}

async function standsAboveTheButtons() {
  const words = await screen.findByTestId('words')

  await waitFor(function isClear() {
    const roomBelow = innerHeight - words.getBoundingClientRect().bottom

    expect(roomBelow).toBe(BUTTON_BAR)
  })
}

export const DrawerStandsAboveTheButtons: Story = {
  render: DrawerAtBottom,
  play: standsAboveTheButtons,
}

function SheetAtSide() {
  return (
    <Sheet defaultOpen>
      <SheetContent style={looks.card}>
        <Words />
      </SheetContent>
    </Sheet>
  )
}

async function startsBelowTheClock() {
  const words = await screen.findByTestId('words')
  const close = await screen.findByRole('button', { name: 'Close' })
  const closePlace = close.getBoundingClientRect()

  expect(words.getBoundingClientRect().top).toBe(STATUS_BAR)
  expect(closePlace.top).toBeGreaterThan(STATUS_BAR)
}

export const SheetStartsBelowTheClock: Story = {
  render: SheetAtSide,
  play: startsBelowTheClock,
}

async function standsAboveTheKeyboard() {
  const words = await screen.findByTestId('words')

  await waitFor(function isClear() {
    const roomBelow = innerHeight - words.getBoundingClientRect().bottom

    expect(roomBelow).toBe(KEYBOARD)
  })
}

export const DrawerStandsAboveTheKeyboard: Story = {
  render: DrawerAtBottom,
  play: standsAboveTheKeyboard,
  beforeEach() {
    const screenHeight = Dimensions.get('screen').height
    const keyboardComes: KeyboardEvent = {
      duration: 0,
      easing: 'keyboard',
      endCoordinates: {
        screenX: 0,
        screenY: screenHeight - KEYBOARD,
        width: 0,
        height: KEYBOARD,
      },
    }

    spyOn(Keyboard, 'addListener').mockImplementation(
      function showKeyboardAtOnce(eventName, answer) {
        if (eventName == 'keyboardDidShow') {
          answer(keyboardComes)
        }

        return { remove() {} }
      },
    )
  },
}

function TourAtWords() {
  const target = useRef<ViewInstance>(null)

  return (
    <View collapsable={false} ref={target}>
      <Words />
      <FeatureTour
        defaultOpen
        steps={[{ target, title: 'Here', text: 'Your first step' }]}
      />
    </View>
  )
}

function MenuAtWords() {
  function ignoreAction() {}

  return (
    <ThumbMenu
      actions={[{ id: 'copy', label: 'Copy' }]}
      label="Message"
      onAction={ignoreAction}
    >
      <Words />
    </ThumbMenu>
  )
}

// The page stands below the status bar, and the cover starts above it. So the
// same place is one status bar lower on the cover.
async function lightsUpTheTarget() {
  const words = screen.getByTestId('words')
  const target = words.parentElement
  const progress = await screen.findByText('1 of 1')
  const card = progress.parentElement?.parentElement

  await waitFor(function standsAround() {
    const light = card?.previousElementSibling?.getBoundingClientRect()
    const place = target?.getBoundingClientRect()

    if (light == null || place == null) {
      throw new Error('The tour is not open')
    }

    const lightMiddle = light.top + light.height / 2
    const targetMiddle = place.top + place.height / 2

    expect(lightMiddle - targetMiddle).toBeCloseTo(STATUS_BAR, 0)
  })
}

export const TourStartsAtItsButton: Story = {
  render: TourAtWords,
  play: lightsUpTheTarget,
}

async function liftsTheMessageInPlace() {
  const button = screen.getByRole('button', { name: 'Actions, Message' })

  fireEvent.click(button)
  await screen.findByText('Copy')

  const [inPage, lifted] = screen.getAllByTestId('words')

  if (inPage == null || lifted == null) {
    throw new Error('The message was not lifted')
  }

  // The lifted message is slightly larger, but keeps its middle.
  const pagePlace = inPage.getBoundingClientRect()
  const liftedPlace = lifted.getBoundingClientRect()
  const pageMiddle = pagePlace.top + pagePlace.height / 2
  const liftedMiddle = liftedPlace.top + liftedPlace.height / 2

  expect(liftedMiddle - pageMiddle).toBeCloseTo(STATUS_BAR, 0)
}

export const ThumbMenuStartsAtItsButton: Story = {
  render: MenuAtWords,
  play: liftsTheMessageInPlace,
}
