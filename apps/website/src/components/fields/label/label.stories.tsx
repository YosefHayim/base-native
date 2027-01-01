import type { Meta, StoryObj } from '@storybook/react-native'
import { Label } from 'touchmade/label'

import copy from './words.json'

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
