import type { Meta, StoryObj } from '@storybook/react-native'

import { BrandIconPreview } from '@/pages/brand-icon-preview'

const meta = {
  title: 'Brand icon',
  component: BrandIconPreview,
} satisfies Meta<typeof BrandIconPreview>

export default meta

type Story = StoryObj<typeof meta>

export const BrandsAndColors: Story = {}
