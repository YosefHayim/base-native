import type { Meta, StoryObj } from '@storybook/react-native'

import { BrandIconExamples } from '@/pages/brand-icon-examples'

const meta = {
  title: 'Brand icon',
  component: BrandIconExamples,
} satisfies Meta<typeof BrandIconExamples>

export default meta

type Story = StoryObj<typeof meta>

export const BrandsAndColors: Story = {}
