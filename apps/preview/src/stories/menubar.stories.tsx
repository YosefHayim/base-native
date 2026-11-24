import type { Meta, StoryObj } from '@storybook/react-native'

import { MenubarPreview } from '@/pages/menubar-preview'

const meta = {
  title: 'Menubar',
  component: MenubarPreview,
} satisfies Meta<typeof MenubarPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Bar: Story = {}
