import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { OrderTrackingScreen } from 'touchmade/order-tracking-screen'

import shop from '@/copy/buying-flow.json'

const meta = {
  title: 'Order tracking screen',
  component: OrderTrackingScreen,
  args: {
    orderNumber: shop.orderId,
    arrival: shop.lateArrival,
    stops: shop.stops,
    currentStopId: 'van',
    updatedAt: '10:12',
    courier: shop.courier,
    onCall: fn(),
    onMessage: fn(),
    onRefresh: fn(),
  },
} satisfies Meta<typeof OrderTrackingScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function tellWhatChanged({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.getByText(shop.lateArrival.title)).toBeVisible()
  await expect(canvas.getByText(shop.lateArrival.before)).toBeVisible()
  await expect(canvas.getByText(shop.lateArrival.reason)).toBeVisible()
  await expect(
    canvas.getByRole('img', { name: 'In the van, stop 3 of 4' }),
  ).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: `Call ${shop.courier.name}` }),
  )
  await expect(args.onCall).toHaveBeenCalledTimes(1)
}

async function keepTheLastPlace({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Look again' }))

  await expect(
    await canvas.findByText(
      "We couldn't look again. This is what we knew last.",
    ),
  ).toBeVisible()
  await expect(canvas.getByText(shop.lateArrival.title)).toBeVisible()
}

async function sayHowOldItIs({ canvas }: PlayStep) {
  await expect(
    canvas.getByText("You're offline. This is from 10:12."),
  ).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Look again' })).toBeNull()
}

async function claimNothingUnknown({ canvas }: PlayStep) {
  await expect(
    canvas.getByText("We don't know where it is right now"),
  ).toBeVisible()
  await expect(canvas.queryByText('Packed')).toBeNull()
  await expect(canvas.queryByRole('img', { name: /stop 1 of 4/ })).toBeNull()
  await expect(canvas.getByText(shop.lateArrival.title)).toBeVisible()
}

async function sayNothingAboutTheParcel({ canvas }: PlayStep) {
  await expect(canvas.queryByText(/still on its way/)).toBeNull()
  await expect(canvas.getByRole('button', { name: 'Try again' })).toBeVisible()
}

const openReceipt = fn()
const openReturns = fn()

async function findReceiptAndReturns({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Receipt, Everything you paid' }),
  )
  await expect(openReceipt).toHaveBeenCalledTimes(1)

  await userEvent.click(
    canvas.getByRole('button', { name: 'Send something back' }),
  )
  await expect(openReturns).toHaveBeenCalledTimes(1)
}

// It can't be sent back yet, and the line says from when on.
async function sayWhyNothingGoesBack({ canvas }: PlayStep) {
  await expect(canvas.getByText('As soon as it arrived')).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: 'Send something back' }),
  ).toBeNull()
}

export const ReceiptAndReturns: Story = {
  args: {
    receipt: {
      title: 'Receipt',
      line: 'Everything you paid',
      onPress: openReceipt,
    },
    returns: { title: 'Send something back', onPress: openReturns },
  },
  play: findReceiptAndReturns,
}

export const NotToBeReturnedYet: Story = {
  args: {
    returns: { title: 'Send something back', line: 'As soon as it arrived' },
  },
  play: sayWhyNothingGoesBack,
}

export const UnknownStop: Story = {
  args: { currentStopId: 'customs' },
  play: claimNothingUnknown,
}

export const Failed: Story = {
  args: { status: 'failed', onRetry: fn() },
  play: sayNothingAboutTheParcel,
}

export const Late: Story = { play: tellWhatChanged }

export const RefreshFails: Story = {
  args: {
    onRefresh: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: keepTheLastPlace,
}

export const Offline: Story = {
  args: { status: 'offline' },
  play: sayHowOldItIs,
}
