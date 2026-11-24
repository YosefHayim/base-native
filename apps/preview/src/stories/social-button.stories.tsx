import type { Meta, StoryObj } from '@storybook/react-native'

import { SocialButtonPreview } from '@/pages/social-button-preview'

const meta = {
  title: 'Social button',
  component: SocialButtonPreview,
} satisfies Meta<typeof SocialButtonPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Brands: Story = {}
