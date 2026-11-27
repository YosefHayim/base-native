import type { Meta, StoryObj } from '@storybook/react-native'

import { IconPreview } from '@/pages/icon-preview'

const meta = {
  title: 'Icon',
  component: IconPreview,
} satisfies Meta<typeof IconPreview>

export default meta

type Story = StoryObj<typeof meta>

export const NamesAndSizes: Story = {}
