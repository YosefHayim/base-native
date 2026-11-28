import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/input-group.json'
import { InputGroupPreview } from '@/pages/input-group-preview'

const meta = {
  title: 'Input group',
  component: InputGroupPreview,
} satisfies Meta<typeof InputGroupPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeInTheSearchField({ canvas, userEvent }: PlayStep) {
  const fields = canvas.getAllByPlaceholderText(copy.searchPlaceholder)
  const field = fields[0]

  if (field == null) {
    throw new Error('search field missing')
  }

  await userEvent.type(field, copy.buttonLabel)

  await expect(field).toHaveValue(copy.buttonLabel)
}

export const Composed: Story = {
  play: typeInTheSearchField,
}
