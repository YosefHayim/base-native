import type { Meta, StoryObj } from '@storybook/react-native'

import { PaginationPreview } from '@/pages/pagination-preview'

const meta = {
  title: 'Pagination',
  component: PaginationPreview,
} satisfies Meta<typeof PaginationPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}
