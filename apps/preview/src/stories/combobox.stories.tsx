import type { Meta, StoryObj } from '@storybook/react-native'

import { ComboboxPreview } from '@/pages/combobox-preview'

const meta = {
  title: 'Combobox',
  component: ComboboxPreview,
} satisfies Meta<typeof ComboboxPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Fruit: Story = {}
