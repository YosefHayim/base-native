import type { Meta, StoryObj } from '@storybook/react-native'

import { TablePreview } from '@/pages/table-preview'

const meta = {
  title: 'Table',
  component: TablePreview,
} satisfies Meta<typeof TablePreview>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}
