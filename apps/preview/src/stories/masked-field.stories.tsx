import type { Meta, StoryObj } from '@storybook/react-native'

import { MaskedFieldExamples } from '@/pages/masked-field-examples'

const meta = {
  title: 'Masked field',
  component: MaskedFieldExamples,
} satisfies Meta<typeof MaskedFieldExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
