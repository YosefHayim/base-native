import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, mocked, waitFor } from 'storybook/test'
import { CartScreen, type CouponAnswer } from 'touchmade/cart-screen'

import shop from '@/copy/buying-flow.json'
import { exampleShop } from '@/docs/shop-example'

const meta = {
  title: 'Cart screen',
  component: CartScreen,
  args: {
    currency: 'EUR',
    locale: 'en-IE',
    defaultItems: shop.items,
    delivery: 490,
    onCheckout: fn(),
    onItemsChange: fn(),
    onShop: fn(),
  },
} satisfies Meta<typeof CartScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const bowl = {
  id: 'bowl',
  title: 'Speckled bowl',
  price: 3800,
  quantity: 1,
}

async function checkOutWithoutSoldOutAndSaved({
  canvas,
  userEvent,
  args,
}: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Check out' }))

  await expect(args.onCheckout).toHaveBeenCalledExactlyOnceWith({
    items: [
      expect.objectContaining({ id: 'bowl', quantity: 2 }),
      expect.objectContaining({ id: 'apron', quantity: 1 }),
    ],
    coupon: null,
    total: 2 * 3800 + 5400 + 490,
  })
}

async function putBackWhereItWas({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Remove Linen apron' }),
  )
  await expect(await canvas.findByText('Linen apron removed')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Put Linen apron back' }),
  )

  await expect(args.onItemsChange).toHaveBeenLastCalledWith(shop.items)
}

async function countCouponAgain({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'One more: Speckled bowl' }),
  )

  // Nobody checks out with savings that belong to another cart.
  const checkOut = canvas.getByRole('button', { name: 'Check out' })

  await expect(checkOut).toBeDisabled()
  await waitFor(function isCounted() {
    return expect(checkOut).toBeEnabled()
  })

  await userEvent.click(checkOut)
  await expect(args.onCheckout).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      coupon: { code: 'HALF', savings: 1520 },
      total: 2 * 3800 - 1520 + 490,
    }),
  )
}

async function loseCouponThatNoLongerFits({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'One less: Speckled bowl' }),
  )

  await waitFor(
    function saysWhy() {
      return expect(canvas.getByText(shop.couponTooSmall)).toBeVisible()
    },
    { timeout: 4000 },
  )
}

async function chargeOnlyWhatIsSeen({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Remove Linen apron' }),
  )
  await expect(args.onItemsChange).toHaveBeenCalledTimes(1)

  // The app didn't take it out, so it is still bought and still shown.
  await expect(canvas.queryByText('Linen apron removed')).toBeNull()
  await expect(canvas.getByText('Linen apron')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Check out' }))
  await expect(args.onCheckout).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ total: 2 * 3800 + 5400 + 490 }),
  )
}

async function checkRestoredCoupon({ canvas, userEvent, args }: PlayStep) {
  const checkOut = canvas.getByRole('button', { name: 'Check out' })

  await waitFor(function wasAsked() {
    return expect(args.onCheckCoupon).toHaveBeenCalledTimes(1)
  })
  await waitFor(function isCounted() {
    return expect(checkOut).toBeEnabled()
  })

  await userEvent.click(checkOut)
  await expect(args.onCheckout).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      coupon: { code: 'HALF', savings: 500 },
      total: 3800 - 500 + 490,
    }),
  )
}

const COUPON_UNCHECKED =
  "We couldn't check your coupon, so this total isn't final."

async function keepCouponWithoutConnection({
  canvas,
  userEvent,
  args,
}: PlayStep) {
  const checkAgain = await canvas.findByRole('button', {
    name: 'Check the coupon again',
  })

  await expect(
    canvas.getByText(COUPON_UNCHECKED, { ignore: '[aria-live]' }),
  ).toBeVisible()
  await expect(canvas.getByText('Not checked yet')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Check out' })).toBeNull()

  await userEvent.click(checkAgain)
  await waitFor(function wasAskedAgain() {
    return expect(args.onCheckCoupon).toHaveBeenCalledTimes(2)
  })

  await userEvent.click(
    await canvas.findByRole('button', { name: 'Check out' }),
  )
  await expect(args.onCheckout).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ total: 3800 - 760 + 490 }),
  )
}

async function keepCouponOffline({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'One more: Speckled bowl' }),
  )
  await new Promise(function waitForAnyQuestion(resolve) {
    setTimeout(resolve, 500)
  })

  await expect(canvas.getByText('Not checked yet')).toBeVisible()
  await expect(args.onCheckCoupon).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByRole('button', { name: 'Check out' }))
  await expect(args.onCheckout).not.toHaveBeenCalled()
}

// An error page has no status. It must not cost anybody the coupon.
async function answerWithError(): Promise<CouponAnswer> {
  return JSON.parse('{ "error": "Internal Server Error" }')
}

async function keepCouponAfterServerError({ canvas }: PlayStep) {
  await expect(
    await canvas.findByRole('button', { name: 'Check the coupon again' }),
  ).toBeVisible()
  await expect(canvas.getByText('Not checked yet')).toBeVisible()

  // The bowl and its delivery. The coupon takes nothing off.
  await expect(await canvas.findByText('€42.90')).toBeVisible()
}

// The app keeps the coupon while the cart is closed, so it hears every change.
async function tellTheAppAboutTheCoupon({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Add a coupon' }))
  await userEvent.type(
    canvas.getByRole('textbox', { name: 'Coupon code' }),
    'HALF',
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Apply' }))
  await waitFor(function wasApplied() {
    return expect(args.onCouponChange).toHaveBeenLastCalledWith({
      code: 'HALF',
      savings: 1520,
    })
  })

  await userEvent.click(
    canvas.getByRole('button', { name: 'One more: Speckled bowl' }),
  )
  await waitFor(function wasCountedAgain() {
    return expect(args.onCouponChange).toHaveBeenLastCalledWith({
      code: 'HALF',
      savings: 2280,
    })
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Remove HALF' }))
  await waitFor(function wasRemoved() {
    return expect(args.onCouponChange).toHaveBeenLastCalledWith(null)
  })
  await expect(args.onCouponChange).toHaveBeenCalledTimes(3)
}

async function tellTheAppAboutTheLostCoupon({
  canvas,
  userEvent,
  args,
}: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'One less: Speckled bowl' }),
  )
  await waitFor(function wasLost() {
    return expect(args.onCouponChange).toHaveBeenCalledExactlyOnceWith(null)
  }, LONG_WAIT)
}

const LONG_WAIT = { timeout: 4000 }

export const CouponToldToTheApp: Story = {
  args: {
    defaultItems: [{ ...bowl, quantity: 2 }],
    onCouponChange: fn(),
    onCheckCoupon: fn(function takeHalfOfTheBowls(_code, lines) {
      const [bowls] = lines
      const quantity = bowls?.quantity ?? 0

      return { status: 'applied' as const, savings: quantity * 760 }
    }),
  },
  play: tellTheAppAboutTheCoupon,
}

export const LostCouponToldToTheApp: Story = {
  args: {
    defaultItems: [{ ...bowl, quantity: 2 }],
    defaultCoupon: { code: shop.coupon, savings: 760 },
    onCheckCoupon: exampleShop.checkCoupon,
    onCouponChange: fn(),
  },
  play: tellTheAppAboutTheLostCoupon,
}

export const CouponOffline: Story = {
  args: {
    defaultItems: [bowl],
    defaultCoupon: { code: 'HALF', savings: 760 },
    onCheckCoupon: fn(answerWithError),
    status: 'offline',
  },
  play: keepCouponOffline,
}

export const CouponServerError: Story = {
  args: {
    defaultItems: [bowl],
    defaultCoupon: { code: 'HALF', savings: 760 },
    onCheckCoupon: fn(answerWithError),
  },
  play: keepCouponAfterServerError,
}

export const AppKeepsRemoved: Story = {
  args: { items: shop.items },
  play: chargeOnlyWhatIsSeen,
}

export const RestoredCoupon: Story = {
  args: {
    defaultItems: [bowl],
    defaultCoupon: { code: 'HALF', savings: 760 },
    onCheckCoupon: fn(async function takeLess(): Promise<CouponAnswer> {
      return { status: 'applied', savings: 500 }
    }),
  },
  play: checkRestoredCoupon,
}

export const CouponWithoutConnection: Story = {
  args: {
    defaultItems: [bowl],
    defaultCoupon: { code: 'HALF', savings: 760 },
    onCheckCoupon: fn(async function takeHalf(): Promise<CouponAnswer> {
      return { status: 'applied', savings: 760 }
    }),
  },
  beforeEach: function loseConnectionOnce({ args }) {
    if (args.onCheckCoupon != null) {
      mocked(args.onCheckCoupon).mockRejectedValueOnce(
        new Error('Network request failed'),
      )
    }
  },
  play: keepCouponWithoutConnection,
}

export const CheckingOut: Story = {
  args: {
    onCheckout: fn(async function neverAnswer() {
      await new Promise(function wait() {})
    }),
  },
  play: checkOutWithoutSoldOutAndSaved,
}

export const RemovedAndBack: Story = { play: putBackWhereItWas }

export const CouponCountedAgain: Story = {
  args: {
    defaultItems: [bowl],
    defaultCoupon: { code: 'HALF', savings: 760 },
    onCheckCoupon: fn(
      async function takeOneFifth(_code, lines): Promise<CouponAnswer> {
        const [line] = lines
        const bowls = line?.quantity ?? 0

        return { status: 'applied', savings: bowls * 760 }
      },
    ),
  },
  play: countCouponAgain,
}

export const CouponLost: Story = {
  args: {
    defaultItems: [{ ...bowl, quantity: 2 }],
    defaultCoupon: { code: shop.coupon, savings: 760 },
    onCheckCoupon: exampleShop.checkCoupon,
  },
  play: loseCouponThatNoLongerFits,
}

export const Empty: Story = { args: { defaultItems: [] } }
