import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/credit-card.json'
import { CreditCardPreview } from '@/pages/credit-card-preview'

const meta = {
  title: 'Credit card',
  component: CreditCardPreview,
} satisfies Meta<typeof CreditCardPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheFace({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.holder)).toBeVisible()
  await expect(canvas.getByText(copy.lastDigits)).toBeVisible()
  await expect(canvas.getByText(copy.expiry)).toBeVisible()
}

export const Default: Story = {
  play: showTheFace,
}
