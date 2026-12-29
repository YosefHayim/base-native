import type { Meta, StoryObj } from '@storybook/react-native'

import { ActionSheetExamples } from '@/pages/action-sheet-examples'

const meta = {
  title: 'Action sheet',
  component: ActionSheetExamples,
} satisfies Meta<typeof ActionSheetExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
