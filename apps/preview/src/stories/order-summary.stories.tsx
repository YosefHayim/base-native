import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/order-summary.json'
import { OrderSummaryPreview } from '@/pages/order-summary-preview'
import { OrderSummaryShowcase } from '@/pages/order-summary-showcase'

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

function showPreview() {
  return <OrderSummaryPreview />
}

export const TotalFollowsTheOrder: Story = {
  play: changeTheOrder,
}

export const Folded: Story = {
  play: foldTheOrder,
}

export const Examples: Story = {
  render: showPreview,
  play: lookAtAllSums,
}
