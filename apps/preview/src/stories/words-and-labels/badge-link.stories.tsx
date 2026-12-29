import type { Meta, StoryObj } from '@storybook/react-native'

import { BadgeLinkExamples } from '@/examples/words-and-labels/badge-link-examples'

const meta = {
  title: 'Badge link',
  component: BadgeLinkExamples,
} satisfies Meta<typeof BadgeLinkExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
