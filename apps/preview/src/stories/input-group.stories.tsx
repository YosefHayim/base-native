import type { Meta, StoryObj } from '@storybook/react-native'

import { InputGroupPreview } from '@/pages/input-group-preview'

const meta = {
  title: 'Input group',
  component: InputGroupPreview,
} satisfies Meta<typeof InputGroupPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}
