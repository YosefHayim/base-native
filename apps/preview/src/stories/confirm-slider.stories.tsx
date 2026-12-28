import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Button, StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { ConfirmSlider } from 'touchmade/confirm-slider'

import copy from '@/copy/confirm-slider.json'
import { ConfirmSliderPreview } from '@/pages/confirm-slider-preview'
import { ConfirmSliderShowcase } from '@/pages/confirm-slider-showcase'
import { waitMilliseconds } from '@/stories/drag'

const meta = {
  title: 'Confirm slider',
  component: ConfirmSliderShowcase,
} satisfies Meta<typeof ConfirmSliderShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function payByHoldingEnter({ canvas, userEvent }: PlayStep) {
  const payButton = canvas.getByRole('button', { name: copy.showcase.pay })

  payButton.focus()
  await userEvent.keyboard('{Enter}')
  await expect(payButton).toHaveAccessibleName(copy.showcase.pay)

  await userEvent.keyboard('{Enter>}')
  await waitFor(function expectPaid() {
    expect(payButton).toHaveAccessibleName(copy.showcase.paid)
  }, LONG_WAIT)
  await userEvent.keyboard('{/Enter}')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcase.again }),
  )
  await expect(payButton).toHaveAccessibleName(copy.showcase.pay)
}

function showExamples() {
  return <ConfirmSliderPreview />
}

async function deleteAlbum({ canvas, userEvent }: PlayStep) {
  const album = canvas.getByRole('button', { name: copy.albumLabel })

  await userEvent.pointer({ target: album, keys: '[MouseLeft]' })
  await expect(album).toHaveAccessibleName(copy.albumLabel)

  await userEvent.pointer({ target: album, keys: '[MouseLeft>]' })
  await waitFor(function expectDeleted() {
    expect(album).toHaveAccessibleName(copy.albumDone)
  }, LONG_WAIT)
  await userEvent.pointer({ target: album, keys: '[/MouseLeft]' })
}

async function bookOnSecondTry({ canvas, userEvent }: PlayStep) {
  const room = canvas.getByRole('button', { name: copy.errorLabel })

  room.focus()
  await userEvent.keyboard('{Enter>}')
  await canvas.findByText(copy.errorFailed, {}, LONG_WAIT)
  await userEvent.keyboard('{/Enter}')
  await expect(room).toHaveAccessibleName(copy.errorLabel)

  await userEvent.keyboard('{Enter>}')
  await waitFor(function expectBooked() {
    expect(room).toHaveAccessibleName(copy.errorDone)
  }, LONG_WAIT)
  await userEvent.keyboard('{/Enter}')
}

async function confirmWithAScreenReader({ canvas, userEvent }: PlayStep) {
  const album = canvas.getByRole('button', { name: copy.albumLabel })

  await userEvent.pointer([
    { target: album, keys: '[MouseLeft>]' },
    { target: document.body, keys: '[/MouseLeft]' },
  ])
  await expect(album).toHaveAccessibleName(copy.albumLabel)

  // A screen reader presses like this, without a mouse or a finger.
  album.click()

  await waitFor(function expectDeleted() {
    expect(album).toHaveAccessibleName(copy.albumDone)
  })
}

// The way for a hand that cannot drag. The first press only asks.
async function payWithTwoPresses({ canvas, userEvent }: PlayStep) {
  const payButton = canvas.getByRole('button', { name: copy.showcase.pay })

  // The second half of a double press is not an answer.
  await userEvent.dblClick(payButton)
  await expect(payButton).toHaveAccessibleName(PRESS_AGAIN)

  await waitMilliseconds(LONGER_THAN_A_DOUBLE_PRESS)
  await userEvent.click(payButton)
  await waitFor(function expectPaid() {
    expect(payButton).toHaveAccessibleName(copy.showcase.paid)
  }, LONG_WAIT)
}

// A thumb that rests on the bill must not pay it.
async function restOnTheBill({ canvas, userEvent }: PlayStep) {
  const payButton = canvas.getByRole('button', { name: copy.showcase.pay })

  await userEvent.pointer({ target: payButton, keys: '[MouseLeft>]' })
  await waitMilliseconds(LONGER_THAN_A_HOLD)
  await expect(payButton).toHaveAccessibleName(copy.showcase.pay)

  await userEvent.pointer({ target: payButton, keys: '[/MouseLeft]' })
  await expect(payButton).toHaveAccessibleName(PRESS_AGAIN)

  // Without an answer the question goes away.
  await waitFor(function expectTheBillAgain() {
    expect(payButton).toHaveAccessibleName(copy.showcase.pay)
  }, LONG_WAIT)
}

function ignorePayment() {
  return
}

function GrowingBill() {
  const [price, setPrice] = useState('€64.00')

  function addDessert() {
    setPrice('€71.00')
  }

  return (
    <View style={looks.bill}>
      <ConfirmSlider
        confirmedLabel={copy.showcase.paid}
        label={`Slide to pay ${price}`}
        pressAgainLabel="Press again and it is paid"
        onConfirm={ignorePayment}
      />
      <Button onPress={addDessert} title="Add dessert" />
    </View>
  )
}

// The question was about the old price.
async function askAgainForANewPrice({ canvas, userEvent }: PlayStep) {
  const payButton = canvas.getByRole('button', { name: 'Slide to pay €64.00' })

  await userEvent.click(payButton)
  await expect(payButton).toHaveAccessibleName('Press again and it is paid')

  canvas.getByRole('button', { name: 'Add dessert' }).click()

  await waitFor(function expectTheNewPrice() {
    expect(payButton).toHaveAccessibleName('Slide to pay €71.00')
  })
}

const PRESS_AGAIN = 'Press again to confirm'
const LONGER_THAN_A_DOUBLE_PRESS = 500
const LONGER_THAN_A_HOLD = 1600
const LONG_WAIT = { timeout: 8000 }

const looks = StyleSheet.create({
  bill: { gap: 16, width: 320, padding: 24 },
})

export const PayBill: Story = { play: payByHoldingEnter }

export const PayWithoutSliding: Story = { play: payWithTwoPresses }

export const RestingThumb: Story = { play: restOnTheBill }

export const PriceChangedInBetween: Story = {
  render: function showGrowingBill() {
    return <GrowingBill />
  },
  play: askAgainForANewPrice,
}

export const HoldToDelete: Story = { render: showExamples, play: deleteAlbum }

export const ScreenReaderAfterLetGo: Story = {
  render: showExamples,
  play: confirmWithAScreenReader,
}

export const BackAfterError: Story = {
  render: showExamples,
  play: bookOnSecondTry,
}
