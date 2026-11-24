import type { Meta, StoryObj } from '@storybook/react-native'
import { Textarea } from 'base-native/textarea'
import { expect } from 'storybook/test'

import copy from '@/copy/textarea.json'

const meta = {
  title: 'Textarea',
  component: Textarea,
  args: {
    placeholder: copy.placeholder,
  },
} satisfies Meta<typeof Textarea>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeANote({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByPlaceholderText(copy.placeholder)

  await userEvent.type(field, 'Hello')

  await expect(field).toHaveValue('Hello')
}

export const Default: Story = {
  play: typeANote,
}

export const Invalid: Story = {
  args: {
    invalid: true,
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}
