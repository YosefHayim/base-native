import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native'
import { expect, fn, mocked, spyOn, waitFor } from 'storybook/test'
import { CheckoutScreen, type PaymentAnswer } from 'touchmade/checkout-screen'

import shop from '@/copy/buying-flow.json'

import { leavesAfterBackPress, pretendToBeAndroid } from './android-back-button'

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

// The words on the screen, without the unseen ones for a screen reader.
const DRAWN = { ignore: '[aria-live]' }

async function takePayment(): Promise<PaymentAnswer> {
  return { status: 'paid' }
}

async function takePaymentSlowly(): Promise<PaymentAnswer> {
  await new Promise(function waitALittle(resolve) {
    setTimeout(resolve, 200)
  })

  return { status: 'paid' }
}

async function loseConnection(): Promise<PaymentAnswer> {
  throw new Error('Network request failed')
}

// What response.json() gives when the server broke.
async function answerWithError(): Promise<PaymentAnswer> {
  return JSON.parse('{ "error": "Internal Server Error" }')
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

async function stayUntilPaid({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await expect(await canvas.findByText('Paying €80.90')).toBeVisible()

  await expect(leavesAfterBackPress()).toBe(false)
  await expect(canvas.getByText('Paying €80.90')).toBeVisible()

  await expect(await canvas.findByText('Paid. Thank you!')).toBeVisible()
  await waitFor(function leavesTheButton() {
    expect(leavesAfterBackPress()).toBe(true)
  })
  await expect(args.onPay).toHaveBeenCalledTimes(1)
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
      DRAWN,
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
  await expect(await canvas.findByText('Not enough on it', DRAWN)).toBeVisible()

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

  await expect(canvas.getByText('Say how you pay', DRAWN)).toBeVisible()
  await expect(args.onPay).not.toHaveBeenCalled()
}

async function payNothingOffline({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))

  await expect(
    canvas.getByText('You can pay as soon as you are back online.', DRAWN),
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

async function showWhatWasCharged({ canvas }: PlayStep) {
  await expect(await canvas.findByText('Paid. Thank you!')).toBeVisible()
  await expect(canvas.getByText('€80.90')).toBeVisible()
}

async function payTheNextOrder({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await expect(await canvas.findByText('Paid. Thank you!')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Next order' }))
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Pay €80.90' }),
  )
  await waitFor(function paysNextOrder() {
    return expect(args.onPay).toHaveBeenLastCalledWith({
      paymentId: '4822-1',
      total: 8090,
    })
  })
}

// The app keeps one payment. An old answer must not take its place.
async function keepTheNextOrder({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Next order' }))
  await new Promise(function waitForOldAnswer(resolve) {
    setTimeout(resolve, 500)
  })

  await expect(args.onPaymentChange).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ status: 'paying', orderId: '4821' }),
  )
  await expect(canvas.getByRole('button', { name: 'Pay €80.90' })).toBeEnabled()
}

async function payAnotherAmount({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await expect(
    await canvas.findByText(
      'Your payment never arrived, and nothing was charged.',
      DRAWN,
    ),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Raise the price' }))
  await waitFor(
    async function paysWithNewId() {
      await userEvent.click(canvas.getByRole('button', { name: 'Pay €90.90' }))
      await expect(args.onPay).toHaveBeenLastCalledWith({
        paymentId: '4821-2',
        total: 9090,
      })
    },
    { timeout: 3000, interval: 300 },
  )
}

async function readServerErrorAsUnsure({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))

  await expect(
    await canvas.findByText('We lost the connection while you paid'),
  ).toBeVisible()
  await waitFor(function canAskAgain() {
    return expect(
      canvas.getByRole('button', { name: 'Ask again' }),
    ).toBeEnabled()
  })
  await expect(canvas.queryByRole('button', { name: /^Pay/ })).toBeNull()
  await expect(args.onPay).toHaveBeenCalledTimes(1)
}

async function sayItOnce({ canvas, canvasElement, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await expect(await canvas.findByText('Not enough on it', DRAWN)).toBeVisible()

  const speakingParts = [
    ...canvasElement.querySelectorAll('[aria-live], [role="alert"]'),
  ]
  const partsWithProblem = speakingParts.filter(function saysProblem(part) {
    return part.textContent.includes('Not enough on it')
  })

  await expect(partsWithProblem).toHaveLength(1)
}

async function sayItOnAPhone({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Pay €80.90' }))
  await expect(await canvas.findByText('Not enough on it', DRAWN)).toBeVisible()

  const spokenWords = mocked(
    AccessibilityInfo.announceForAccessibility,
  ).mock.calls.flat()

  await expect(spokenWords).toEqual([
    'Paying €80.90. This takes a few seconds.',
    'Not enough on it',
  ])
}

// The page around everything doesn't count: from there, Tab starts at the top.
async function focusStandsAt(words: HTMLElement) {
  await waitFor(function focusArrived() {
    expect(document.activeElement).not.toBe(document.body)
    expect(document.activeElement).toContainElement(words)
  })
}

// The pressed button can't hold the focus while it waits. Whoever pays with the
// keyboard goes on at the words that say what happened, and not at the top.
async function goOnAtTheRefusal({ canvas, userEvent, args }: PlayStep) {
  canvas.getByRole('button', { name: 'Pay €80.90' }).focus()
  await userEvent.keyboard('{Enter}')

  const refusal = await canvas.findByText('Not enough on it', DRAWN)

  await focusStandsAt(refusal)

  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Pay €80.90' })).toHaveFocus()

  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  await expect(args.onPayment).toHaveBeenCalledTimes(1)
}

async function goOnAtTheQuestion({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Pay €80.90' }).focus()
  await userEvent.keyboard('{Enter}')

  const question = await canvas.findByText(
    'We lost the connection while you paid',
    DRAWN,
  )

  await focusStandsAt(question)
}

async function goOnAtTheGoodNews({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Pay €80.90' }).focus()
  await userEvent.keyboard('{Enter}')

  const goodNews = await canvas.findByRole('heading', {
    name: 'Paid. Thank you!',
  })

  await focusStandsAt(goodNews)
}

async function leaveTheFocusAlone({ canvas }: PlayStep) {
  await expect(await canvas.findByText('Not enough on it', DRAWN)).toBeVisible()
  await expect(document.activeElement).toBe(document.body)
}

export const FocusAfterARefusal: Story = {
  args: {
    onPay: fn(async function decline() {
      return { status: 'declined', message: 'Not enough on it' } as const
    }),
  },
  play: goOnAtTheRefusal,
}

export const FocusAfterALostConnection: Story = {
  args: { onPay: fn(loseConnection), onCheckPayment: fn(loseConnection) },
  play: goOnAtTheQuestion,
}

export const FocusAfterPaying: Story = { play: goOnAtTheGoodNews }

// The page around it keeps the focus until somebody presses here.
export const OpensWithARefusal: Story = {
  args: {
    defaultPaymentState: {
      status: 'declined',
      orderId: shop.orderId,
      attempt: 1,
      total: 8090,
      message: 'Not enough on it',
    },
  },
  play: leaveTheFocusAlone,
}

export const Paying: Story = { play: payExactlyWhatTheButtonSays }

export const FoundPaidLater: Story = {
  args: {
    amounts: { lines: [] },
    defaultPaymentState: {
      status: 'paying',
      orderId: '4821',
      attempt: 1,
      total: 8090,
    },
  },
  play: showWhatWasCharged,
}

export const NextOrder: Story = {
  render: function showNextOrder(args) {
    return <CheckoutOfNextOrder {...args} />
  },
  play: payTheNextOrder,
}

export const LateAnswerOfOldOrder: Story = {
  args: { onPay: fn(takePaymentSlowly), onPaymentChange: fn() },
  render: function showNextOrder(args) {
    return <CheckoutOfNextOrder {...args} />
  },
  play: keepTheNextOrder,
}

export const NewTotalAfterwards: Story = {
  args: {
    onPay: fn(loseConnection),
    onCheckPayment: fn(async function answerNotCharged() {
      return { status: 'not-charged' } as const
    }),
  },
  render: function showChangingPrice(args) {
    return <CheckoutWithNewPrice {...args} />
  },
  play: payAnotherAmount,
}

export const ServerError: Story = {
  args: { onPay: fn(answerWithError), onCheckPayment: fn(answerWithError) },
  play: readServerErrorAsUnsure,
}

export const SaidOnce: Story = {
  args: {
    onPay: fn(async function decline() {
      return { status: 'declined', message: 'Not enough on it' } as const
    }),
  },
  play: sayItOnce,
}

export const SaidOnAPhone: Story = {
  args: {
    onPay: fn(async function decline() {
      return { status: 'declined', message: 'Not enough on it' } as const
    }),
  },
  beforeEach: function pretendToBeAPhone() {
    const systemBefore = Platform.OS

    Platform.OS = 'ios'
    spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(
      function stayQuiet() {},
    )

    return function goBackToTheWeb() {
      Platform.OS = systemBefore
    }
  },
  play: sayItOnAPhone,
}

export const PressedTwice: Story = {
  args: { onPay: fn(neverAnswer) },
  play: pressTwiceAndPayOnce,
}

export const BackButtonWhilePaying: Story = {
  args: { onPay: fn(takePaymentSlowly) },
  beforeEach: pretendToBeAndroid,
  play: stayUntilPaid,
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
  args: {
    defaultPaymentState: {
      status: 'paying',
      orderId: '4821',
      attempt: 1,
      total: 8090,
    },
  },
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

function CheckoutOfNextOrder(
  settings: React.ComponentProps<typeof CheckoutScreen>,
) {
  const [orderId, setOrderId] = useState('4821')

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        onPress={function startNextOrder() {
          setOrderId('4822')
        }}
      >
        <Text>Next order</Text>
      </Pressable>
      <CheckoutScreen {...settings} orderId={orderId} />
    </View>
  )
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
