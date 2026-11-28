import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { NativeSelectPreview } from '@/pages/native-select-preview'

const meta = {
  title: 'Native select',
  component: NativeSelectPreview,
} satisfies Meta<typeof NativeSelectPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openTheList({ canvas, userEvent }: PlayStep) {
  const [trigger] = canvas.getAllByRole('combobox')

  if (trigger == null) {
    throw new Error('trigger missing')
  }

  await expect(trigger).toHaveAttribute('aria-expanded', 'false')

  await userEvent.click(trigger)

  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
}

export const Default: Story = {
  play: openTheList,
}

export const Small: Story = {
  args: {
    size: 'sm',
  },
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
