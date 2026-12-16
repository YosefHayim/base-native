import type { Meta, StoryObj } from '@storybook/react-native'

import { NavBarPreview } from '@/pages/nav-bar-preview'

const meta = {
  title: 'Nav bar',
  component: NavBarPreview,
} satisfies Meta<typeof NavBarPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
