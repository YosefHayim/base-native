import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import { FormAndThanks } from '@/pages/cross-fade-preview'

import { holdMovements } from './held-movements'

const meta = {
  title: 'Cross fade',
  component: FormAndThanks,
} satisfies Meta<typeof FormAndThanks>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const DETAIL_HEIGHT = 80

function OpenAndClose() {
  const [isOpen, setIsOpen] = useState(false)

  function toggle() {
    setIsOpen(isOpen == false)
  }

  return (
    <View>
      <Button entrance="none" label="Toggle" onPress={toggle} />

      <View testID="place">
        <CrossFade name={String(isOpen)}>
          {isOpen && <Text style={looks.detail}>The detail</Text>}
        </CrossFade>
      </View>
    </View>
  )
}

function TypedText() {
  const [words, setWords] = useState('')

  return (
    <CrossFade name="form">
      <TextInput accessibilityLabel="Reply" onChangeText={setWords} />
      <Text>{`You wrote: ${words}`}</Text>
    </CrossFade>
  )
}

const looks = StyleSheet.create({
  detail: {
    height: DETAIL_HEIGHT,
  },
})

async function hearOnlyTheNewContent({ canvas, userEvent }: PlayStep) {
  const { endMovements } = holdMovements()
  const send = canvas.getByRole('button', { name: 'Send' })

  await userEvent.click(send)

  // The old content still fades, but nobody hears it or can press it.
  await expect(send).toBeInTheDocument()
  await expect(canvas.queryByRole('button', { name: 'Send' })).toBeNull()
  await expect(getComputedStyle(send).pointerEvents).toBe('none')
  await expect(canvas.getAllByRole('button')).toHaveLength(1)

  await endMovements()

  await expect(send).not.toBeInTheDocument()
  await expect(canvas.getByRole('button', { name: 'Change' })).toBeVisible()
}

async function keepTheFocus({ canvas, userEvent }: PlayStep) {
  const { endMovements } = holdMovements()

  canvas.getByRole('button', { name: 'Send' }).focus()
  await userEvent.keyboard('{Enter}')

  const change = canvas.getByRole('button', { name: 'Change' })

  await expect(change).toHaveFocus()

  await endMovements()
  await expect(change).toHaveFocus()

  await userEvent.keyboard('{Enter}')

  // Not the text field, which is first but would open the keyboard of a phone.
  await expect(canvas.getByRole('button', { name: 'Send' })).toHaveFocus()
}

// As a menu does that closes a moment after its item was pressed.
async function takeBackALateFocus({ canvas, userEvent }: PlayStep) {
  const { endMovements } = holdMovements()
  const send = canvas.getByRole('button', { name: 'Send' })

  await userEvent.click(send)
  send.focus()
  await endMovements()

  await expect(canvas.getByRole('button', { name: 'Change' })).toHaveFocus()
}

// The browser tells a height a moment later. No person presses that fast.
async function waitUntilMeasured() {
  await new Promise(function waitForHeight(resolve) {
    setTimeout(resolve, 100)
  })
}

async function holdTheHeight({ canvas, userEvent }: PlayStep) {
  const { endMovements } = holdMovements()
  const place = canvas.getByTestId('place')
  const toggle = canvas.getByRole('button', { name: 'Toggle' })

  await waitUntilMeasured()
  await userEvent.click(toggle)

  await expect(canvas.getByText('The detail')).toBeInTheDocument()
  await expect(place.offsetHeight).toBe(0)

  await waitFor(async function checkOpen() {
    await endMovements()
    expect(place.offsetHeight).toBe(DETAIL_HEIGHT)
  })

  await userEvent.click(toggle)
  await expect(place.offsetHeight).toBe(DETAIL_HEIGHT)

  // What leaves is cut at the edge of the place that gets lower.
  await waitFor(function checkCut() {
    const leavingSheet = canvas.getByText('The detail').parentElement

    expect(leavingSheet).toHaveStyle({ overflow: 'hidden' })
  })

  await waitFor(async function checkClosed() {
    await endMovements()
    expect(place.offsetHeight).toBe(0)
  })
}

async function pressAgainDuringTheFade({ canvas, userEvent }: PlayStep) {
  const { showLastPicture, endMovements } = holdMovements()
  const place = canvas.getByTestId('place')
  const toggle = canvas.getByRole('button', { name: 'Toggle' })

  await waitUntilMeasured()
  await userEvent.click(toggle)
  await waitUntilMeasured()
  await userEvent.click(toggle)

  // It goes back from where it is, it doesn't open first and then snap shut.
  await showLastPicture()
  await expect(place.offsetHeight).toBe(0)

  await endMovements()
  await expect(place.offsetHeight).toBe(0)
  await expect(canvas.queryByText('The detail')).toBeNull()
}

async function typeWithoutAFade({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByLabelText('Reply')

  await userEvent.type(field, 'Hello')

  await expect(field).toHaveFocus()
  await expect(canvas.getByText('You wrote: Hello')).toBeVisible()
}

export const OnlyTheNewContentIsHeard: Story = {
  play: hearOnlyTheNewContent,
}

export const FocusStaysOnTheButtonInItsPlace: Story = {
  play: keepTheFocus,
}

export const LateFocusIsNotLost: Story = {
  play: takeBackALateFocus,
}

export const HeightDoesNotJump: Story = {
  render: OpenAndClose,
  play: holdTheHeight,
}

export const PressedAgainDuringTheFade: Story = {
  render: OpenAndClose,
  play: pressAgainDuringTheFade,
}

export const SameContentStaysInPlace: Story = {
  render: TypedText,
  play: typeWithoutAFade,
}
