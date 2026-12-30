import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { PaywallScreen } from 'touchmade/paywall-screen'

import copy from '@/copy/paywall-screen.json'
import { waitForever } from '@/stories/steps/wait'

const meta = {
  title: 'Paywall screen',
  component: PaywallScreen,
  args: {
    title: copy.offer,
    line: copy.offerLine,
    benefits: copy.benefits,
    plans: [
      {
        ...copy.plans.year,
        id: 'year',
        period: 'year',
        trialDays: 7,
        reminderDaysBefore: 2,
      },
      { ...copy.plans.month, id: 'month', period: 'month' },
    ],
    today: new Date(2026, 11, 27),
    locale: 'en-GB',
    onSubscribe: fn(),
    onRestore: fn(),
    onTerms: fn(),
    onPrivacy: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof PaywallScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const styles = StyleSheet.create({
  // As in the browser on the stage of a laptop.
  lowWindow: {
    height: 300,
  },
})

async function startTheTrial({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.getByText("Fri 1 Jan: we'll remind you")).toBeVisible()
  await expect(canvas.getByText('Sun 3 Jan')).toBeVisible()
  await expect(
    canvas.getByText('Then €39.00 a year, until you cancel'),
  ).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Try 7 days for free' }),
  )
  await expect(args.onSubscribe).toHaveBeenCalledExactlyOnceWith('year')
}

async function chooseTheMonth({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('radio', { name: 'Monthly, €4.99 a month' }),
  )
  await expect(canvas.getByText('27 January')).toBeVisible()
  await expect(
    canvas.getByText('€4.99 a month, until you cancel'),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Subscribe' }))
  await expect(args.onSubscribe).toHaveBeenCalledExactlyOnceWith('month')
}

async function pressTwiceWhileWaiting({ canvas, userEvent, args }: PlayStep) {
  const start = canvas.getByRole('button', { name: 'Try 7 days for free' })

  await userEvent.click(start)
  await expect(start).toBeDisabled()
  await expect(args.onSubscribe).toHaveBeenCalledTimes(1)
}

async function loseTheConnection({ canvas, userEvent }: PlayStep) {
  const month = canvas.getByRole('radio', { name: 'Monthly, €4.99 a month' })

  await userEvent.click(month)
  await userEvent.click(canvas.getByRole('button', { name: 'Subscribe' }))
  await expect(
    await canvas.findByText(
      "That didn't go through, and nothing was charged. Try again.",
    ),
  ).toBeVisible()
  await expect(month).toBeChecked()
}

async function restoreNothing({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Restore purchase' }),
  )
  await expect(await canvas.findByText(copy.nothingToRestore)).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Restore purchase' }),
  ).toBeEnabled()
}

export const StartingATrial: Story = {
  play: startTheTrial,
}

export const PayingByTheMonth: Story = {
  play: chooseTheMonth,
}

export const Waiting: Story = {
  args: {
    onSubscribe: fn(async function neverAnswer() {
      await waitForever()
    }),
  },
  play: pressTwiceWhileWaiting,
}

export const NoConnection: Story = {
  args: {
    onSubscribe: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: loseTheConnection,
}

export const WaitingForPrices: Story = {
  args: { plans: [] },
  play: async function waitForTheStore({ canvas }) {
    await expect(
      canvas.getByRole('button', { name: 'Subscribe' }),
    ).toBeDisabled()
    await expect(canvas.queryByRole('radio')).toBeNull()
  },
}

function readEdges(element: HTMLElement) {
  return element.getBoundingClientRect()
}

export const NothingCoversThePlansInALowWindow: Story = {
  decorators: [
    function inALowWindow(ShowStory) {
      return (
        <View style={styles.lowWindow}>
          <ShowStory />
        </View>
      )
    },
  ],
  play: async function findTheButtonBelow({ canvas }) {
    const plans = canvas.getAllByRole('radio').map(readEdges)
    const lowestPlan = plans.at(-1)?.bottom ?? 0
    const button = canvas.getByRole('button', { name: 'Try 7 days for free' })

    await expect(plans).toHaveLength(2)
    await expect(readEdges(button).top).toBeGreaterThan(lowestPlan)
  },
}

export const NothingToRestore: Story = {
  args: {
    onRestore: fn(async function findNothing() {
      return { message: copy.nothingToRestore }
    }),
  },
  play: restoreNothing,
}
