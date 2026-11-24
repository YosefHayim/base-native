import type { Meta, StoryObj } from '@storybook/react-native'
import { Spinner } from 'base-native/spinner'

const meta = {
  title: 'Spinner',
  component: Spinner,
} satisfies Meta<typeof Spinner>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Larger: Story = {
  args: {
    size: 'lg',
  },
}
