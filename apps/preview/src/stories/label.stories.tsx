import type { Meta, StoryObj } from '@storybook/react-native'
import { Label } from 'base-native/label'

import copy from '@/copy/label.json'

const meta = {
  title: 'Label',
  component: Label,
  args: {
    children: copy.words,
    htmlFor: copy.controlId,
  },
} satisfies Meta<typeof Label>

export default meta

type Story = StoryObj<typeof meta>

export const Email: Story = {}
