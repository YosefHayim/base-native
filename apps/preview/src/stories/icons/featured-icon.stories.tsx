import type { Meta, StoryObj } from '@storybook/react-native'

import { FeaturedIconExamples } from '@/examples/icons/featured-icon-examples'

const meta = {
  title: 'Featured icon',
  component: FeaturedIconExamples,
} satisfies Meta<typeof FeaturedIconExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
