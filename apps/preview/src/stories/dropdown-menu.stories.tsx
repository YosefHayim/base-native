import type { Meta, StoryObj } from '@storybook/react-native'

import { DropdownMenuPreview } from '@/pages/dropdown-menu-preview'

const meta = {
  title: 'Dropdown menu',
  component: DropdownMenuPreview,
} satisfies Meta<typeof DropdownMenuPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Menu: Story = {}
