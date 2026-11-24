import type { Meta, StoryObj } from '@storybook/react-native'

import { BackgroundPatternPreview } from '@/pages/background-pattern-preview'

const meta = {
  title: 'Background pattern',
  component: BackgroundPatternPreview,
} satisfies Meta<typeof BackgroundPatternPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
