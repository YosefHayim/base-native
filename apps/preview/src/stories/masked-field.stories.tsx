import type { Meta, StoryObj } from '@storybook/react-native'

import { MaskedFieldPreview } from '@/pages/masked-field-preview'

const meta = {
  title: 'Masked field',
  component: MaskedFieldPreview,
} satisfies Meta<typeof MaskedFieldPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
