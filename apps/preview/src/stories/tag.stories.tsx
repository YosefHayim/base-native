import type { Meta, StoryObj } from '@storybook/react-native'

import { TagExamples } from '@/pages/tag-examples'

const meta = {
  title: 'Tag',
  component: TagExamples,
} satisfies Meta<typeof TagExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
