import type { Meta, StoryObj } from '@storybook/react-native'

import copy from '@/copy/navigation-menu.json'
import { NavigationMenuSample } from '@/pages/navigation-menu-preview'

const meta = {
  title: 'Navigation menu',
  component: NavigationMenuSample,
  args: {
    caption: copy.sharedPanel,
    isSharedPanel: true,
  },
} satisfies Meta<typeof NavigationMenuSample>

export default meta

type Story = StoryObj<typeof meta>

export const SharedPanel: Story = {}

export const OnTheTrigger: Story = {
  args: {
    caption: copy.onTheTrigger,
    isSharedPanel: false,
  },
}
