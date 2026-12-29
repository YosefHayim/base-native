import type { Meta, StoryObj } from '@storybook/react-native'

import copy from '@/copy/navigation-menu.json'
import { NavigationMenuExample } from '@/examples/navigation/navigation-menu-examples'

const meta = {
  title: 'Navigation menu',
  component: NavigationMenuExample,
  args: {
    caption: copy.sharedPanel,
    isSharedPanel: true,
  },
} satisfies Meta<typeof NavigationMenuExample>

export default meta

type Story = StoryObj<typeof meta>

export const SharedPanel: Story = {}

export const OnTheTrigger: Story = {
  args: {
    caption: copy.onTheTrigger,
    isSharedPanel: false,
  },
}
