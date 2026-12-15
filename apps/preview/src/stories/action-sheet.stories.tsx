import type { Meta, StoryObj } from '@storybook/react-native'

import { ActionSheetPreview } from '@/pages/action-sheet-preview'

const meta = {
  title: 'Action sheet',
  component: ActionSheetPreview,
} satisfies Meta<typeof ActionSheetPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
