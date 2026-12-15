import type { Meta, StoryObj } from '@storybook/react-native'

import { SortableTablePreview } from '@/pages/sortable-table-preview'

const meta = {
  title: 'Sortable table',
  component: SortableTablePreview,
} satisfies Meta<typeof SortableTablePreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
