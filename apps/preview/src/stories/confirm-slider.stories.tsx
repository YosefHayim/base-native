import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Button, StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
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
        words={{ pressAgain: 'Press again and it is paid' }}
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

// The bank refuses every payment, so the slider never becomes confirmed.
function RefusedBill() {
  const [payments, setPayments] = useState(0)

  function askTheBank() {
    setPayments(payments + 1)
  }

  return (
    <View style={looks.bill}>
      <ConfirmSlider
        confirmed={false}
        confirmedLabel={copy.showcase.paid}
        label={REFUSED_BILL}
        onConfirm={askTheBank}
      />
      <Text>{`Asked the bank: ${payments}`}</Text>
    </View>
  )
}

function showRefusedBill() {
  return <RefusedBill />
}

async function payOnceForOneQuestion({ canvas, userEvent }: PlayStep) {
  const payButton = canvas.getByRole('button', { name: REFUSED_BILL })

  await userEvent.click(payButton)
  await waitMilliseconds(LONGER_THAN_A_DOUBLE_PRESS)
  await userEvent.click(payButton)
  await expect(await canvas.findByText('Asked the bank: 1')).toBeVisible()
  await expect(payButton).toHaveAccessibleName(REFUSED_BILL)

  // This press asks a new question.
  await waitMilliseconds(LONGER_THAN_A_DOUBLE_PRESS)
  await userEvent.click(payButton)
  await expect(payButton).toHaveAccessibleName(PRESS_AGAIN)
  await expect(canvas.getByText('Asked the bank: 1')).toBeVisible()
}

// Some people double-click slowly, and systems allow half a second.
async function doublePressSlowly({ canvas, userEvent }: PlayStep) {
  const payButton = canvas.getByRole('button', { name: REFUSED_BILL })

  await userEvent.click(payButton)
  await waitMilliseconds(SLOW_DOUBLE_PRESS)
  await userEvent.pointer({ target: payButton, keys: '[MouseLeft>]' })
  await waitMilliseconds(LONG_SECOND_PRESS)
  await userEvent.pointer({ target: payButton, keys: '[/MouseLeft]' })

  await expect(payButton).toHaveAccessibleName(PRESS_AGAIN)
  await expect(canvas.getByText('Asked the bank: 0')).toBeVisible()
}

async function slideThereAndBack(payButton: HTMLElement, fromTheStart: number) {
  const box = payButton.getBoundingClientRect()
  const clientX = box.left + fromTheStart
  const clientY = box.top + box.height / 2
  const start = { buttons: 1, clientX, clientY }
  const touched = document.elementFromPoint(clientX, clientY)

  if (touched == null) {
    throw new Error('The slider is not on the screen.')
  }

  fireEvent.mouseDown(touched, start)
  await waitMilliseconds(BETWEEN_MOVES)
  fireEvent.mouseMove(touched, { ...start, clientX: clientX + 60 })
  await waitMilliseconds(BETWEEN_MOVES)
  fireEvent.mouseMove(touched, { ...start, clientX: clientX + 2 })
  await waitMilliseconds(BETWEEN_MOVES)
  fireEvent.mouseUp(touched, { ...start, clientX: clientX + 2 })
}

// Somebody who slides back has changed their mind.
async function slideBackWhileItAsks({ canvas, userEvent }: PlayStep) {
  const payButton = canvas.getByRole('button', { name: REFUSED_BILL })

  await userEvent.click(payButton)
  await waitMilliseconds(LONGER_THAN_A_DOUBLE_PRESS)
  await expect(payButton).toHaveAccessibleName(PRESS_AGAIN)

  await slideThereAndBack(payButton, ON_THE_PLATE)
  await slideThereAndBack(payButton, BESIDE_THE_PLATE)

  await waitMilliseconds(BETWEEN_MOVES)
  await expect(canvas.getByText('Asked the bank: 0')).toBeVisible()
}

// The app changes its mind while somebody is still holding.
function RestlessTrip() {
  const [price, setPrice] = useState('€4.06')
  const [rate, setRate] = useState('day')
  const [paid, setPaid] = useState('Nothing paid')

  function changePrice() {
    setPrice('€9.80')
  }

  function changeRate() {
    setRate('night')
  }

  function pay() {
    setPaid(`Paid at the ${rate} rate`)
  }

  return (
    <View style={looks.bill}>
      <ConfirmSlider
        confirmed={false}
        confirmedLabel={copy.showcase.paid}
        gesture="hold"
        label={`Hold to pay ${price}`}
        onConfirm={pay}
      />
      <ConfirmSlider
        confirmed={false}
        confirmedLabel={copy.showcase.paid}
        label={`Slide to pay ${price}`}
        onConfirm={pay}
      />
      <Text>{paid}</Text>
      <Button onPress={changePrice} title="Change the price" />
      <Button onPress={changeRate} title="Change the rate" />
    </View>
  )
}

function showRestlessTrip() {
  return <RestlessTrip />
}

async function changePriceDuringHold({ canvas, userEvent }: PlayStep) {
  const hold = canvas.getByRole('button', { name: 'Hold to pay €4.06' })
  const changePrice = canvas.getByRole('button', { name: 'Change the price' })

  await userEvent.pointer({ target: hold, keys: '[MouseLeft>]' })
  await waitMilliseconds(HALF_OF_A_HOLD)
  changePrice.click()
  await waitMilliseconds(LONGER_THAN_A_HOLD)
  await expect(canvas.getByText('Nothing paid')).toBeVisible()
  await userEvent.pointer({ target: hold, keys: '[/MouseLeft]' })
}

async function changePriceDuringEnter({ canvas, userEvent }: PlayStep) {
  const slide = canvas.getByRole('button', { name: 'Slide to pay €4.06' })
  const changePrice = canvas.getByRole('button', { name: 'Change the price' })

  slide.focus()
  await userEvent.keyboard('{Enter>}')
  await waitMilliseconds(HALF_OF_A_HOLD)
  changePrice.click()
  await waitMilliseconds(LONGER_THAN_A_HOLD)
  await expect(canvas.getByText('Nothing paid')).toBeVisible()
  await userEvent.keyboard('{/Enter}')

  // The new price takes a hold of its own.
  await userEvent.keyboard('{Enter>}')
  await canvas.findByText('Paid at the day rate', {}, LONG_WAIT)
  await userEvent.keyboard('{/Enter}')
}

// The words are the same, so the hold goes on, and what is newest counts.
async function changeRateDuringHold({ canvas, userEvent }: PlayStep) {
  const hold = canvas.getByRole('button', { name: 'Hold to pay €4.06' })
  const changeRate = canvas.getByRole('button', { name: 'Change the rate' })

  await userEvent.pointer({ target: hold, keys: '[MouseLeft>]' })
  await waitMilliseconds(HALF_OF_A_HOLD)
  changeRate.click()
  await canvas.findByText('Paid at the night rate', {}, LONG_WAIT)
  await userEvent.pointer({ target: hold, keys: '[/MouseLeft]' })
}

const HALF_OF_A_HOLD = 500
const REFUSED_BILL = 'Slide to pay €12.00'
const PRESS_AGAIN = 'Press again to confirm'
const LONGER_THAN_A_DOUBLE_PRESS = 700
const SLOW_DOUBLE_PRESS = 450
const LONG_SECOND_PRESS = 250
const BETWEEN_MOVES = 32
const ON_THE_PLATE = 24
const BESIDE_THE_PLATE = 120
const LONGER_THAN_A_HOLD = 1600
const LONG_WAIT = { timeout: 8000 }

const looks = StyleSheet.create({
  bill: { gap: 16, width: 320, padding: 24 },
})

export const PayBill: Story = { play: payByHoldingEnter }

export const PayWithoutSliding: Story = { play: payWithTwoPresses }

export const RestingThumb: Story = { play: restOnTheBill }

export const OnePaymentForOneQuestion: Story = {
  render: showRefusedBill,
  play: payOnceForOneQuestion,
}

export const NewPriceEndsTheHold: Story = {
  render: showRestlessTrip,
  play: changePriceDuringHold,
}

export const NewPriceEndsTheEnterKey: Story = {
  render: showRestlessTrip,
  play: changePriceDuringEnter,
}

export const TheNewestPaymentCounts: Story = {
  render: showRestlessTrip,
  play: changeRateDuringHold,
}

export const SlowDoublePress: Story = {
  render: showRefusedBill,
  play: doublePressSlowly,
}

export const SlidThereAndBack: Story = {
  render: showRefusedBill,
  play: slideBackWhileItAsks,
}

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
