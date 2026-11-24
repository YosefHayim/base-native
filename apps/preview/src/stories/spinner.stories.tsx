import type { Meta, StoryObj } from '@storybook/react-native'
import { Spinner } from 'base-native/spinner'

import copy from '@/copy/spinner.json'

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

export const Small: Story = {
  args: {
    size: 'sm',
  },
}

export const ExtraLarge: Story = {
  args: {
    size: 'xl',
  },
}

export const WithLabel: Story = {
  args: {
    label: copy.loadingLabel,
  },
}
