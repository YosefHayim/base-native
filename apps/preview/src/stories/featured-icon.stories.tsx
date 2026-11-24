import type { Meta, StoryObj } from '@storybook/react-native'

import { FeaturedIconPreview } from '@/pages/featured-icon-preview'

const meta = {
  title: 'Featured icon',
  component: FeaturedIconPreview,
} satisfies Meta<typeof FeaturedIconPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
