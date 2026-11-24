import type { Meta, StoryObj } from '@storybook/react-native'

import copy from '@/copy/tabs.json'
import { TabsSample } from '@/pages/tabs-preview'

const meta = {
  title: 'Tabs',
  component: TabsSample,
  args: {
    caption: copy.defaultLook,
    variant: 'default',
  },
} satisfies Meta<typeof TabsSample>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Line: Story = {
  args: {
    caption: copy.lineLook,
    variant: 'line',
  },
}
