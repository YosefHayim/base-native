import type { Meta, StoryObj } from '@storybook/react-native'

import { CreditCardExamples } from './examples'

const meta = {
  title: 'Credit card',
  component: CreditCardExamples,
} satisfies Meta<typeof CreditCardExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
