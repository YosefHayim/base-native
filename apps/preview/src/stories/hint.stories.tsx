import type { Meta, StoryObj } from '@storybook/react-native'

import { HintPreview } from '@/pages/hint-preview'

const meta = {
  title: 'Hint',
  component: HintPreview,
} satisfies Meta<typeof HintPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
