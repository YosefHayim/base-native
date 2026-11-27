import type { Meta, StoryObj } from '@storybook/react-native'

import { IllustrationsPreview } from '@/pages/illustrations-preview'

const meta = {
  title: 'Illustrations',
  component: IllustrationsPreview,
} satisfies Meta<typeof IllustrationsPreview>

export default meta

type Story = StoryObj<typeof meta>

export const AllScenes: Story = {}
