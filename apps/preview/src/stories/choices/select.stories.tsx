import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen } from 'storybook/test'

import copy from '@/copy/select.json'
import { SelectExample } from '@/examples/choices/select-examples'
import { SelectShowcase } from '@/examples/choices/select-showcase'

const meta = {
  title: 'Select',
  component: SelectExample,
  args: {
    position: 'item-aligned',
    size: 'md',
  },
} satisfies Meta<typeof SelectExample>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function namesTheApple(accessibleName: string) {
  return accessibleName.includes(copy.apple)
}

async function pickApple({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('combobox', { name: copy.fruitLabel })

  await userEvent.click(trigger)

  const apple = screen.getByRole('option', { name: namesTheApple })

  await userEvent.click(apple)

  await expect(trigger).toHaveAccessibleName(
    `${copy.fruitLabel}, ${copy.apple}`,
  )
}

export const ItemAligned: Story = {
  play: pickApple,
}

async function showsThePresetLabel({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.showcaseStart)).toBeVisible()
}

export const PresetValue: Story = {
  render: SelectShowcase,
  play: showsThePresetLabel,
}

export const Small: Story = {
  args: {
    size: 'sm',
  },
}

export const Popper: Story = {
  args: {
    position: 'popper',
  },
}
