import type { Meta, StoryObj } from '@storybook/react-native'
import { OrderTrackingScreen } from 'base-native/order-tracking-screen'
import { expect, fn } from 'storybook/test'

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
