import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen } from 'storybook/test'

import copy from '@/copy/select.json'
import { SelectPreview } from '@/pages/select-preview'
import { SelectShowcase } from '@/pages/select-showcase'

const meta = {
  title: 'Select',
  component: SelectPreview,
  args: {
    position: 'item-aligned',
    size: 'default',
  },
} satisfies Meta<typeof SelectPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function namesThePlaceholder(accessibleName: string) {
  return accessibleName.includes(copy.placeholder)
}

function namesTheApple(accessibleName: string) {
  return accessibleName.includes(copy.apple)
}

async function pickApple({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: namesThePlaceholder })

  await userEvent.click(trigger)

  const apple = screen.getByRole('button', { name: namesTheApple })

  await userEvent.click(apple)

  await expect(
    canvas.getByRole('button', { name: namesTheApple }),
  ).toBeVisible()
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
