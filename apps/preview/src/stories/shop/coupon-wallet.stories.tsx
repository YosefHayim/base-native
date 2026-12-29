import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, useState } from 'react'
import { View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { CouponWallet } from 'touchmade/coupon-wallet'

import copy from '@/copy/coupon-wallet.json'
import { CouponWalletExamples } from '@/examples/shop/coupon-wallet-examples'
import {
  couponDay,
  delivery,
  goesWithDelivery,
  kitchen,
  spring,
  welcome,
  winter,
} from '@/examples/shop/coupon-wallet-shop'

const meta = {
  title: 'Coupon wallet',
  component: CouponWallet,
  args: {
    coupons: [kitchen, welcome, delivery, spring, winter],
    currency: 'USD',
    entrance: 'none',
    locale: copy.locale,
    orderTotal: 6400,
    today: couponDay,
    onValueChange: fn(),
  },
} satisfies Meta<typeof CouponWallet>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const USE_KITCHEN = { name: 'Use: Everything for the kitchen' }
const USE_WELCOME = { name: 'Use: Your first order' }
const USE_DELIVERY = { name: 'Use: Free delivery' }
const MAKE_SMALLER = 'Make the order smaller'

async function useOneAfterTheOther({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', USE_KITCHEN))
  await expect(args.onValueChange).toHaveBeenLastCalledWith([kitchen.id])
  await expect(
    canvas.getAllByText('Takes the place of Everything for the kitchen'),
  ).toHaveLength(2)

  await userEvent.click(canvas.getByRole('button', USE_WELCOME))
  await expect(args.onValueChange).toHaveBeenLastCalledWith([welcome.id])

  await userEvent.click(
    canvas.getByRole('button', { name: 'In use: Your first order' }),
  )
  await expect(args.onValueChange).toHaveBeenLastCalledWith([])
}

async function useTwoTogether({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', USE_KITCHEN))
  await userEvent.click(canvas.getByRole('button', USE_DELIVERY))
  await expect(args.onValueChange).toHaveBeenLastCalledWith([
    kitchen.id,
    delivery.id,
  ])
}

async function readWhyNot({ canvas }: PlayStep) {
  await expect(canvas.getByText('Add $12.00 more to use it')).toBeVisible()
  await expect(canvas.getByText('Starts Mar 20, 2027')).toBeVisible()
  await expect(canvas.getByText('Ended Feb 14, 2027')).toBeVisible()
  await expect(canvas.queryByRole('button', USE_KITCHEN)).toBeNull()
}

async function loseTheCoupon({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: MAKE_SMALLER }))
  await waitFor(async function hearThatNothingIsInUse() {
    await expect(args.onValueChange).toHaveBeenCalledExactlyOnceWith([])
  })
}

function WalletOfShrinkingOrder(
  walletProps: ComponentProps<typeof CouponWallet>,
) {
  const [orderTotal, setOrderTotal] = useState(6400)

  return (
    <View>
      <Button
        label={MAKE_SMALLER}
        onPress={function makeSmaller() {
          setOrderTotal(3800)
        }}
      />
      <CouponWallet {...walletProps} orderTotal={orderTotal} />
    </View>
  )
}

export const OneAtATime: Story = { play: useOneAfterTheOther }

export const Together: Story = {
  args: { canCombine: goesWithDelivery },
  play: useTwoTogether,
}

export const Reasons: Story = {
  args: { orderTotal: 3800 },
  play: readWhyNot,
}

export const ShrinkingOrder: Story = {
  args: { defaultValue: [kitchen.id] },
  render: function showShrinkingOrder(walletProps) {
    return <WalletOfShrinkingOrder {...walletProps} />
  },
  play: loseTheCoupon,
}

export const EveryState: Story = {
  render: function showEveryState() {
    return <CouponWalletExamples />
  },
}
