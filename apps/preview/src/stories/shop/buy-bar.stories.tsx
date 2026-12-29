import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { BuyBar } from 'touchmade/buy-bar'

import copy from '@/copy/buy-bar.json'
import { BuyBarExamples } from '@/examples/shop/buy-bar-examples'

const meta = {
  title: 'Buy bar',
  component: BuyBar,
  args: {
    currency: 'USD',
    entrance: 'none',
    locale: copy.locale,
    price: 3800,
    onAmountChange: fn(),
    onBuy: fn(),
  },
} satisfies Meta<typeof BuyBar>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const BUY = { name: 'Add to cart' }

async function buyUpToTheLimit({ canvas, userEvent, args }: PlayStep) {
  const moreButton = canvas.getByRole('button', { name: 'Increase' })

  await userEvent.click(moreButton)
  await expect(
    canvas.getByText('At most 3 for each customer'),
  ).toBeInTheDocument()
  await expect(moreButton).toHaveAttribute('aria-disabled', 'true')

  await userEvent.click(canvas.getByRole('button', BUY))
  await expect(args.onBuy).toHaveBeenCalledExactlyOnceWith(2)
}

async function typeAnAmount({ canvas, userEvent, args }: PlayStep) {
  const amountField = canvas.getByLabelText('Amount')

  await userEvent.clear(amountField)
  await userEvent.type(amountField, '40')
  await userEvent.click(canvas.getByRole('button', BUY))
  await expect(args.onBuy).toHaveBeenCalledExactlyOnceWith(6)
}

async function askToHearAboutIt({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.queryByRole('button', BUY)).toBeNull()

  const tellMe = canvas.getByRole('button', { name: "Tell me when it's back" })

  await userEvent.click(tellMe)
  await expect(args.onTellMe).toHaveBeenCalledOnce()
  await waitFor(async function findPromise() {
    await expect(tellMe).toHaveAttribute('aria-disabled', 'true')
  })
}

async function tryAgainAfterAFailure({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', BUY))

  const problems = await canvas.findAllByText('That did not work. Try again.')

  await expect(problems.length).toBeGreaterThan(0)

  await userEvent.click(canvas.getByRole('button', BUY))
  await expect(args.onBuy).toHaveBeenCalledTimes(2)
}

async function pressAClosedButton({ canvas }: PlayStep) {
  await expect(canvas.getByRole('button', BUY)).toHaveAttribute(
    'aria-disabled',
    'true',
  )
}

export const Limit: Story = {
  args: { limitPerCustomer: 3, amountInCart: 1 },
  play: buyUpToTheLimit,
}

export const TypedAmount: Story = {
  args: { inStock: 6 },
  play: typeAnAmount,
}

export const SoldOut: Story = {
  args: { inStock: 0, onTellMe: fn() },
  play: askToHearAboutIt,
}

export const NoConnection: Story = {
  args: {
    onBuy: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: tryAgainAfterAFailure,
}

export const CartHasAll: Story = {
  args: { limitPerCustomer: 2, amountInCart: 2 },
  play: pressAClosedButton,
}

export const EveryState: Story = {
  render: function showEveryState() {
    return <BuyBarExamples />
  },
}
