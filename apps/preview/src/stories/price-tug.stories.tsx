import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { DirectionProvider } from 'base-native/direction'
import { PriceTug } from 'base-native/price-tug'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, within } from 'storybook/test'

import copy from '@/copy/price-tug.json'
import { PriceTugPreview } from '@/pages/price-tug-preview'
import { PriceTugShowcase } from '@/pages/price-tug-showcase'

const meta = {
  title: 'Price tug',
  component: PriceTugShowcase,
} satisfies Meta<typeof PriceTugShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The browser tells a control its width one frame after it is drawn.
function waitForWidth() {
  return new Promise(function waitTwoFrames(finish) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(finish)
    })
  })
}

async function pullFarRight({ canvas, userEvent }: PlayStep) {
  await waitForWidth()

  const rope = canvas.getByRole('slider')
  const frame = rope.getBoundingClientRect()

  function readSpot(share: number) {
    const across = frame.left + frame.width * share
    const down = frame.top + frame.height / 2

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: rope, coords: readSpot(0.5) },
    { target: rope, coords: readSpot(0.7) },
    { target: rope, coords: readSpot(0.95) },
    { keys: '[/MouseLeft]', target: rope, coords: readSpot(0.95) },
  ])
}

async function sendPulledPrice(step: PlayStep) {
  const { canvas, userEvent } = step

  await pullFarRight(step)

  await expect(canvas.getByText('+€80')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Send €420' }))
  await expect(canvas.getByRole('slider')).toHaveAttribute(
    'aria-disabled',
    'true',
  )

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcase.change }),
  )
  await expect(canvas.getByRole('button', { name: 'Send €420' })).toBeVisible()
}

async function pullToYourPrice(step: PlayStep) {
  await pullFarRight(step)

  await expect(
    step.canvas.getByRole('button', { name: 'Send €340' }),
  ).toBeVisible()
}

async function moveWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const rope = canvas.getByRole('slider', { name: copy.offerLabel })

  await userEvent.tab()
  await expect(rope).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  await expect(rope).toHaveAttribute(
    'aria-valuetext',
    '€395, +€55, −€25, Likely yes',
  )

  await userEvent.keyboard('{ArrowUp}')
  await expect(rope).toHaveAttribute('aria-valuetext', '€400, +€60, −€20')

  await userEvent.keyboard('{Home}')
  await expect(rope).toHaveAttribute('aria-valuetext', '€340, −€80')
}

async function keepOwnPrice({ canvas, userEvent }: PlayStep) {
  const rope = canvas.getByRole('slider', { name: copy.sellerName })

  rope.focus()
  await userEvent.keyboard('{ArrowRight}')

  await expect(rope).toHaveAttribute('aria-valuetext', '$1,725, −$125, +$225')
}

interface CounterofferProps {
  heldByApp: boolean
  firstPrice: number
}

function Counteroffer({ heldByApp, firstPrice }: CounterofferProps) {
  const [theirPrice, setTheirPrice] = useState(420)
  const [price, setPrice] = useState(firstPrice)

  function lowerTheirPrice() {
    setTheirPrice(360)
  }

  function raiseTheirPrice() {
    setTheirPrice(420)
  }

  return (
    <View>
      <PriceTug
        currency="€"
        defaultValue={firstPrice}
        onValueChange={setPrice}
        theirPrice={theirPrice}
        yourPrice={340}
        {...(heldByApp && { value: price })}
      />
      <Button label="They ask €360" onPress={lowerTheirPrice} />
      <Button label="They ask €420" onPress={raiseTheirPrice} />
      <Text>{`Send €${price}`}</Text>
    </View>
  )
}

async function fitTheCounteroffer({ canvas, userEvent }: PlayStep) {
  const rope = canvas.getByRole('slider')

  await userEvent.click(canvas.getByRole('button', { name: 'They ask €360' }))
  await expect(rope).toHaveAttribute('aria-valuetext', '€360, +€20')
  await expect(rope).toHaveAttribute('aria-valuenow', '360')
  await expect(within(rope).getByText('€360')).toBeVisible()
  await expect(canvas.getByText('Send €360')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'They ask €420' }))
  await expect(rope).toHaveAttribute('aria-valuetext', '€360, +€20, −€60')
  await expect(canvas.getByText('Send €360')).toBeVisible()
}

async function fitThePriceOfTheApp({ canvas }: PlayStep) {
  await expect(canvas.getByRole('slider')).toHaveAttribute(
    'aria-valuetext',
    '€420, +€80',
  )
  await expect(canvas.getByText('Send €420')).toBeVisible()
}

function showCounteroffer() {
  return <Counteroffer firstPrice={380} heldByApp={false} />
}

function showCounterofferHeldByApp() {
  return <Counteroffer firstPrice={380} heldByApp />
}

function showPriceOutsideTheLimits() {
  return <Counteroffer firstPrice={500} heldByApp />
}

function showExamples() {
  return <PriceTugPreview />
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <PriceTugShowcase />
    </DirectionProvider>
  )
}

export const PulledAndSent: Story = { play: sendPulledPrice }

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: pullToYourPrice,
}

export const WithTheKeyboard: Story = { play: moveWithTheKeyboard }

export const SellerHoldsNothing: Story = {
  render: showExamples,
  play: keepOwnPrice,
}

export const LowerCounteroffer: Story = {
  render: showCounteroffer,
  play: fitTheCounteroffer,
}

export const LowerCounterofferHeldByApp: Story = {
  render: showCounterofferHeldByApp,
  play: fitTheCounteroffer,
}

export const AppHoldsTooMuch: Story = {
  render: showPriceOutsideTheLimits,
  play: fitThePriceOfTheApp,
}
