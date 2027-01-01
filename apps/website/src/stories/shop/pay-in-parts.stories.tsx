import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor, within } from 'storybook/test'
import { PayInParts } from 'touchmade/pay-in-parts'

import copy from '@/copy/pay-in-parts.json'
import { PayInPartsExamples } from '@/examples/shop/pay-in-parts-examples'
import {
  dayAfterSecond,
  firstRefunded,
  onePaid,
  planDay,
  secondFailed,
  secondOnItsWay,
  secondWithFee,
  twoYears,
} from '@/examples/shop/pay-in-parts-plans'
import { PayInPartsShowcase } from '@/examples/shop/pay-in-parts-showcase'

const meta = {
  title: 'Pay in parts',
  component: PayInParts,
  args: {
    currency: 'USD',
    entrance: 'none',
    locale: copy.locale,
    payments: onePaid,
    today: planDay,
    onPay: fn(),
  },
} satisfies Meta<typeof PayInParts>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const PAY = { name: 'Pay now' }

async function payTheNextOne({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.getByText('Due in 11 days')).toBeVisible()
  await expect(canvas.getByText('$120.00 of $480.00 paid')).toBeVisible()

  const lastRow = within(canvas.getAllByRole('listitem')[3] ?? document.body)

  await expect(lastRow.getByText('Apr 20, 2027')).toBeVisible()
  await expect(lastRow.getByText('$120.00')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', PAY))
  await expect(args.onPay).toHaveBeenCalledExactlyOnceWith(onePaid[1])
}

async function pressTwice({ canvas, userEvent, args }: PlayStep) {
  await userEvent.dblClick(canvas.getByRole('button', PAY))
  await expect(args.onPay).toHaveBeenCalledTimes(1)
}

async function tryAgainAfterNoNetwork({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', PAY))
  await waitFor(async function hearThatItFailed() {
    await expect(canvas.getByText(/^Failed/)).toBeInTheDocument()
  })
  await userEvent.click(canvas.getByRole('button'))
  await waitFor(async function askTheAppAgain() {
    await expect(args.onPay).toHaveBeenCalledTimes(2)
  })
}

async function payTheLateOne({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.getByText('3 days late')).toBeVisible()
  await expect(canvas.getByText('Due in 11 days')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', PAY))
  await expect(args.onPay).toHaveBeenCalledExactlyOnceWith(onePaid[1])
}

async function readWhyItFailed({ canvas }: PlayStep) {
  await expect(canvas.getByText('Didn’t go through')).toBeVisible()
  await expect(canvas.getByText(copy.note)).toBeVisible()
  await expect(canvas.getByRole('button', { name: 'Try again' })).toBeVisible()
}

async function waitForTheBank({ canvas }: PlayStep) {
  await expect(canvas.getByText('On its way')).toBeVisible()
  await expect(canvas.queryByRole('button')).toBeNull()
}

async function readTheFee({ canvas }: PlayStep) {
  await expect(canvas.getByText('With a fee of $5.00')).toBeVisible()
  await expect(canvas.getByText('With $5.00 in fees')).toBeVisible()
  await expect(canvas.getByText('$120.00 of $485.00 paid')).toBeVisible()
}

async function readWhatCameBack({ canvas }: PlayStep) {
  await expect(canvas.getByText('Refunded')).toBeVisible()
  await expect(canvas.getByText('$120.00 refunded')).toBeVisible()
  await expect(canvas.getByText('$0.00 of $360.00 paid')).toBeVisible()
}

async function openTheWholePlan({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getAllByRole('listitem')).toHaveLength(6)
  await userEvent.click(
    canvas.getByRole('button', { name: 'Show all 24 payments' }),
  )
  await expect(canvas.getAllByRole('listitem')).toHaveLength(24)
  await userEvent.click(canvas.getByRole('button', { name: 'Show fewer' }))
  await expect(canvas.getAllByRole('listitem')).toHaveLength(6)
}

export const NextPayment: Story = { play: payTheNextOne }

export const PressedTwice: Story = {
  args: {
    onPay: fn(function neverAnswer() {
      return new Promise<void>(function waitForever() {})
    }),
  },
  play: pressTwice,
}

export const PressedTwiceWithoutPromise: Story = { play: pressTwice }

export const NoNetwork: Story = {
  args: {
    onPay: fn(async function failOnTheWay() {
      throw new Error('No network')
    }),
  },
  play: tryAgainAfterNoNetwork,
}

export const LatePayment: Story = {
  args: { today: dayAfterSecond },
  play: payTheLateOne,
}

export const FailedPayment: Story = {
  args: { payments: secondFailed },
  play: readWhyItFailed,
}

export const OnItsWay: Story = {
  args: { payments: secondOnItsWay },
  play: waitForTheBank,
}

export const WithFee: Story = {
  args: { payments: secondWithFee, today: dayAfterSecond },
  play: readTheFee,
}

export const Refunded: Story = {
  args: { payments: firstRefunded },
  play: readWhatCameBack,
}

export const LongPlan: Story = {
  args: { payments: twoYears },
  play: openTheWholePlan,
}

export const Showcase: Story = {
  render: function showShowcase() {
    return <PayInPartsShowcase />
  },
}

export const EveryState: Story = {
  render: function showEveryState() {
    return <PayInPartsExamples />
  },
}
