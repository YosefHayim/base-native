import type { Meta, StoryObj } from '@storybook/react-native'
import { NavigationMenuExample } from './examples'
import copy from './words.json'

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
