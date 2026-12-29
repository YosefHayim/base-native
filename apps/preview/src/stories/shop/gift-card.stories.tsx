import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { GiftCard } from 'touchmade/gift-card'

import copy from '@/copy/gift-card.json'
import { GiftCardExamples } from '@/examples/shop/gift-card-examples'

const meta = {
  title: 'Gift card',
  component: GiftCard,
  args: {
    amount: 5000,
    code: copy.code,
    currency: 'USD',
    entrance: 'none',
    from: copy.from,
    locale: copy.locale,
    message: copy.message,
    to: copy.to,
    today: new Date(2027, 2, 9),
    onCodeShow: fn(),
    onOpenChange: fn(),
  },
} satisfies Meta<typeof GiftCard>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const SHOW_CODE = { name: 'Show code' }
const CODE_IN_GROUPS = 'GH7K 2MWQ 91TP'

async function openAndShowTheCode({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.queryByText(CODE_IN_GROUPS)).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Open' }))
  await expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith(true)

  const code = await canvas.findByText(CODE_IN_GROUPS)

  // The foil also keeps a screen reader away from it.
  await expect(code.closest('[inert]')).not.toBeNull()

  await userEvent.click(canvas.getByRole('button', SHOW_CODE))
  await expect(args.onCodeShow).toHaveBeenCalledOnce()
  await waitFor(async function findUncoveredCode() {
    await expect(code.closest('[inert]')).toBeNull()
  })
}

async function findNoCode({ canvas }: PlayStep) {
  await expect(canvas.queryByRole('button', SHOW_CODE)).toBeNull()
  await expect(canvas.queryByText(CODE_IN_GROUPS)).toBeNull()
}

export const Wrapped: Story = {
  args: { defaultOpen: false },
  play: openAndShowTheCode,
}

export const NothingLeft: Story = {
  args: { balance: 0 },
  play: findNoCode,
}

export const Ended: Story = {
  args: { validUntil: new Date(2027, 1, 28) },
  play: findNoCode,
}

export const EveryState: Story = {
  render: function showEveryState() {
    return <GiftCardExamples />
  },
}
