import type { Meta, StoryObj } from '@storybook/react-native'
import { CheckoutScreen, type PaymentAnswer } from 'base-native/checkout-screen'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import shop from '@/copy/buying-flow.json'

const bowls = { id: 'bowl', title: 'Speckled bowl', price: 3800, quantity: 2 }

const meta = {
  title: 'Checkout screen',
  component: CheckoutScreen,
  args: {
    orderId: shop.orderId,
    amounts: { lines: [bowls], delivery: 490 },
    currency: 'EUR',
    locale: 'en-IE',
    address: { title: 'Noa Levi' },
    delivery: { title: 'Thursday, 14 January' },
    payment: { title: 'Visa' },
    onAddress: fn(),
    onDelivery: fn(),
    onPayment: fn(),
    onPay: fn(takePayment),
    onCheckPayment: fn(takePayment),
    onDone: fn(),
    onBack: fn(),
  },
} satisfies Meta<typeof CheckoutScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function takePayment(): Promise<PaymentAnswer> {
  return { status: 'paid' }
}

async function loseConnection(): Promise<PaymentAnswer> {
  throw new Error('Network request failed')
}

async function neverAnswer(): Promise<PaymentAnswer> {
  await new Promise(function wait() {})

  return { status: 'unsure' }
}

async function payExactlyWhatTheButtonSays({
  canvas,
  userEvent,
  args,
}: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))

  await expect(await canvas.findByText('Paid. Thank you!')).toBeVisible()
  await expect(args.onPay).toHaveBeenCalledExactlyOnceWith({
    paymentId: '4821-1',
    total: 8090,
  })
}

async function pressTwiceAndPayOnce({ canvas, userEvent, args }: PlayStep) {
  await userEvent.dblClick(canvas.getByRole('button', { name: 'Pay €80.90' }))

  await expect(await canvas.findByText('Paying €80.90')).toBeVisible()
  await expect(args.onPay).toHaveBeenCalledTimes(1)
  await expect(canvas.queryByRole('button', { name: 'Back' })).toBeNull()
}

async function askInsteadOfPayingAgain({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))

  await expect(
    await canvas.findByText('We lost the connection while you paid'),
  ).toBeVisible()
  await waitFor(function wasAsked() {
    return expect(args.onCheckPayment).toHaveBeenCalledWith('4821-1')
  })
  await expect(canvas.queryByRole('button', { name: /^Pay/ })).toBeNull()
  await expect(args.onPay).toHaveBeenCalledTimes(1)
}

async function payAgainUnderTheSameId({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await expect(
    await canvas.findByText(
      'Your payment never arrived, and nothing was charged.',
    ),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await waitFor(function wasPaidAgain() {
    return expect(args.onPay).toHaveBeenLastCalledWith({
      paymentId: '4821-1',
      total: 8090,
    })
  })
}

async function payWithAnotherCard({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await expect(await canvas.findByText('Not enough on it')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Pay another way' }))
  await expect(args.onPayment).toHaveBeenCalledTimes(1)

  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await waitFor(function hasNewId() {
    return expect(args.onPay).toHaveBeenLastCalledWith({
      paymentId: '4821-2',
      total: 8090,
    })
  })
}

async function askBeforeAnythingElse({ canvas, args }: PlayStep) {
  await waitFor(function wasAsked() {
    return expect(args.onCheckPayment).toHaveBeenCalledExactlyOnceWith('4821-1')
  })
  await expect(await canvas.findByText('Paid. Thank you!')).toBeVisible()
  await expect(args.onPay).not.toHaveBeenCalled()
}

async function sayWhatIsMissing({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))

  await expect(canvas.getByText('Say how you pay')).toBeVisible()
  await expect(args.onPay).not.toHaveBeenCalled()
}

async function payNothingOffline({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))

  await expect(
    canvas.getByText('You can pay as soon as you are back online.'),
  ).toBeVisible()
  await expect(args.onPay).not.toHaveBeenCalled()
}

async function neverTakeAnUnseenAmount({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Raise the price' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €90.90' }))

  await expect(args.onPay).not.toHaveBeenCalled()
  await expect(
    canvas.getByText('The total was €80.90 before'),
  ).toBeInTheDocument()

  await waitFor(
    async function paysOnceItWasSeen() {
      await userEvent.click(canvas.getByRole('button', { name: 'Pay €90.90' }))
      await expect(args.onPay).toHaveBeenCalledWith({
        paymentId: '4821-1',
        total: 9090,
      })
    },
    { timeout: 3000, interval: 300 },
  )
}

export const Paying: Story = { play: payExactlyWhatTheButtonSays }

export const PressedTwice: Story = {
  args: { onPay: fn(neverAnswer) },
  play: pressTwiceAndPayOnce,
}

export const ConnectionLost: Story = {
  args: { onPay: fn(loseConnection), onCheckPayment: fn(loseConnection) },
  play: askInsteadOfPayingAgain,
}

export const NeverArrived: Story = {
  args: {
    onPay: fn(loseConnection),
    onCheckPayment: fn(async function answerNotCharged() {
      return { status: 'not-charged' } as const
    }),
  },
  play: payAgainUnderTheSameId,
}

export const Declined: Story = {
  args: {
    onPay: fn(async function decline() {
      return { status: 'declined', message: 'Not enough on it' } as const
    }),
  },
  play: payWithAnotherCard,
}

export const ClosedWhilePaying: Story = {
  args: { defaultPaymentState: { status: 'paying', attempt: 1 } },
  play: askBeforeAnythingElse,
}

export const NothingToPayWith: Story = {
  args: { payment: null },
  play: sayWhatIsMissing,
}

export const Offline: Story = {
  args: { status: 'offline' },
  play: payNothingOffline,
}

export const PriceChanges: Story = {
  render: function showChangingPrice(args) {
    return <CheckoutWithNewPrice {...args} />
  },
  play: neverTakeAnUnseenAmount,
}

function CheckoutWithNewPrice(
  settings: React.ComponentProps<typeof CheckoutScreen>,
) {
  const [price, setPrice] = useState(bowls.price)

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        onPress={function raisePrice() {
          setPrice(4300)
        }}
      >
        <Text>Raise the price</Text>
      </Pressable>
      <CheckoutScreen
        {...settings}
        amounts={{ lines: [{ ...bowls, price }], delivery: 490 }}
      />
    </View>
  )
}
