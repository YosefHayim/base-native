import type { Meta, StoryObj } from '@storybook/react-native'
import { Dimensions, Platform, StatusBar, Text } from 'react-native'
import { expect, fireEvent, screen, spyOn, waitFor } from 'storybook/test'
import { ReactionPicker } from 'touchmade/reaction-picker'

import copy from '@/copy/reaction-picker.json'
import { ReactionPickerShowcase } from '@/examples/chat/reaction-picker-showcase'

const meta = {
  title: 'Reaction picker',
  component: ReactionPickerShowcase,
} satisfies Meta<typeof ReactionPickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const GOAL_LINE = 'Then I stand in goal again, no complaints'

function readMiddle(element: HTMLElement) {
  const { left, top, width, height } = element.getBoundingClientRect()

  return { clientX: left + width / 2, clientY: top + height / 2 }
}

function touch(place: { clientX: number; clientY: number }) {
  return { ...place, pointerType: 'touch', isPrimary: true, bubbles: true }
}

async function holdAndSlide({ canvas }: PlayStep) {
  const message = canvas.getByText(GOAL_LINE)
  const start = readMiddle(message)

  fireEvent.mouseDown(message, { ...start, buttons: 1 })

  const funny = await screen.findByRole('button', { name: 'Funny' })
  const funnyPlace = touch(readMiddle(funny))

  fireEvent.pointerMove(message, funnyPlace)
  await expect(await screen.findByText('Funny')).toBeVisible()

  fireEvent.pointerUp(message, funnyPlace)
  fireEvent.mouseUp(message, funnyPlace)

  await waitFor(function reactionIsCounted() {
    return expect(
      canvas.getByRole('button', { name: '😂 1, yours' }),
    ).toBeEnabled()
  })
}

async function reactByKeyboard({ canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', {
    name: `React, Daan: ${copy.showcaseLines[0]?.text}`,
  })

  button.focus()
  await userEvent.keyboard('{Enter}')

  const yes = await screen.findByRole('button', { name: 'Yes' })

  await waitFor(function firstHasFocus() {
    return expect(yes).toHaveFocus()
  })
  await userEvent.keyboard('{Enter}')

  // Asked for again each time, because another button takes its place on landing.
  await waitFor(function countHasLanded() {
    return expect(
      canvas.getByRole('button', { name: '👍 5, yours' }),
    ).toBeEnabled()
  })
}

async function takeBack({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: '❤️ 2' }))
  await userEvent.click(canvas.getByRole('button', { name: '❤️ 3, yours' }))

  await expect(canvas.getByRole('button', { name: '❤️ 2' })).toBeVisible()
}

const STATUS_BAR = 40

function OneMessage() {
  return (
    <ReactionPicker label="Daan">
      <Text testID="message">{GOAL_LINE}</Text>
    </ReactionPicker>
  )
}

// On Android the page stands below the status bar and the cover starts above
// it, so the same place is one status bar lower on the cover.
async function liftsTheMessageInPlace() {
  fireEvent.click(screen.getByRole('button', { name: 'React, Daan' }))
  await screen.findByLabelText('Funny')

  const [inPage, lifted] = screen.getAllByTestId('message')

  if (inPage == null || lifted == null) {
    throw new Error('The message was not lifted')
  }

  const pagePlace = readMiddle(inPage)
  const liftedPlace = readMiddle(lifted)

  expect(liftedPlace.clientY - pagePlace.clientY).toBeCloseTo(STATUS_BAR, 0)
}

export const LiftedInPlaceOnAndroid: Story = {
  render: OneMessage,
  play: liftsTheMessageInPlace,
  beforeEach() {
    const browser = Platform.OS
    const windowSize = Dimensions.get('window')
    const screenSize = {
      ...windowSize,
      height: windowSize.height + STATUS_BAR,
    }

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
}

export const HeldAndSlid: Story = {
  play: holdAndSlide,
}

export const ByKeyboard: Story = {
  play: reactByKeyboard,
}

export const TakenBack: Story = {
  play: takeBack,
}
