import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { CouponField } from 'touchmade/coupon-field'
import { OrderSummary } from 'touchmade/order-summary'

import copy from '@/copy/order-summary.json'
import { checkPotteryCode } from '@/examples/shop/coupon-field-shop'
import { OrderSummaryExamples } from '@/examples/shop/order-summary-examples'
import { potteryLines } from '@/examples/shop/order-summary-products'
import { OrderSummaryShowcase } from '@/examples/shop/order-summary-showcase'

const meta = {
  title: 'Order summary',
  component: OrderSummaryShowcase,
} satisfies Meta<typeof OrderSummaryShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const ANSWER_TIME = { timeout: 4000 }

async function changeTheOrder({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: `${copy.pay} $138.00` }),
  ).toBeVisible()

  await userEvent.click(canvas.getByText(copy.tomorrow))
  await expect(
    canvas.getByRole('button', { name: `${copy.pay} $146.00` }),
  ).toBeVisible()
  await expect(canvas.getByText('+$8.00 Delivery')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Add a coupon' }))

  const codeField = await canvas.findByLabelText('Coupon code')

  await userEvent.type(codeField, `${copy.couponCode}{Enter}`)

  await expect(
    await canvas.findByRole(
      'button',
      { name: `${copy.pay} $126.20` },
      ANSWER_TIME,
    ),
  ).toBeVisible()
}

async function foldTheOrder({ canvas, userEvent }: PlayStep) {
  const heading = canvas.getByRole('button', {
    name: `${copy.sampleLabel}, 4 items`,
  })

  await expect(heading).toHaveAttribute('aria-expanded', 'true')

  await userEvent.click(heading)

  await expect(heading).toHaveAttribute('aria-expanded', 'false')
  await expect(canvas.getByText('Total')).toBeVisible()
}

async function lookAtAllSums({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.voucher)).toBeVisible()
  await expect(canvas.queryByText('-$200.00')).toBeNull()
}

// The coupon field holds its coupon itself here.
async function foldAroundACoupon({ canvas, userEvent }: PlayStep) {
  const heading = canvas.getByRole('button', {
    name: `${copy.sampleLabel}, 4 items`,
  })
  const removeName = `Remove ${copy.couponCode}`

  await userEvent.click(canvas.getByRole('button', { name: 'Add a coupon' }))
  await userEvent.type(
    await canvas.findByLabelText('Coupon code'),
    `${copy.couponCode}{Enter}`,
  )
  await canvas.findByRole('button', { name: removeName }, ANSWER_TIME)

  await userEvent.click(heading)
  await waitFor(async function findNothingInTheFold() {
    await expect(canvas.queryByRole('button', { name: removeName })).toBeNull()
  })

  await userEvent.click(heading)
  await expect(
    await canvas.findByRole('button', { name: removeName }),
  ).toBeVisible()
}

function showWithOwnCoupon() {
  return (
    <OrderSummary
      currency="USD"
      defaultOpen
      folding="always"
      lines={potteryLines}
      locale={copy.locale}
    >
      <CouponField
        currency="USD"
        locale={copy.locale}
        onCheck={checkPotteryCode}
      />
    </OrderSummary>
  )
}

function showPreview() {
  return <OrderSummaryExamples />
}

export const TotalFollowsTheOrder: Story = {
  play: changeTheOrder,
}

export const Folded: Story = {
  play: foldTheOrder,
}

export const FoldedAroundACoupon: Story = {
  render: showWithOwnCoupon,
  play: foldAroundACoupon,
}

export const Examples: Story = {
  render: showPreview,
  play: lookAtAllSums,
}
