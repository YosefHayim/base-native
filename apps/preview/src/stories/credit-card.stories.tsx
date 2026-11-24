import type { Meta, StoryObj } from '@storybook/react-native'

import { CreditCardPreview } from '@/pages/credit-card-preview'

const meta = {
  title: 'Credit card',
  component: CreditCardPreview,
} satisfies Meta<typeof CreditCardPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
