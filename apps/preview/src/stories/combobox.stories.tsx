import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/combobox.json'
import { ComboboxPreview } from '@/pages/combobox-preview'
import { ComboboxShowcase } from '@/pages/combobox-showcase'

const meta = {
  title: 'Combobox',
  component: ComboboxPreview,
} satisfies Meta<typeof ComboboxPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function namesThePlaceholder(accessibleName: string) {
  return accessibleName.includes(copy.placeholder)
}

function namesTheApple(accessibleName: string) {
  return accessibleName.includes(copy.apple)
}

async function filterThenPickApple({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: namesThePlaceholder })

  await userEvent.click(trigger)

  const filter = canvas.getByPlaceholderText(copy.filterHint)
  const missedWord = 'zzz'

  await userEvent.type(filter, missedWord)

  await expect(canvas.getByText(copy.empty)).toBeVisible()

  await userEvent.clear(filter)

  const apple = canvas.getByRole('button', { name: namesTheApple })

  await userEvent.click(apple)

  const placeholder = canvas.queryByRole('button', {
    name: namesThePlaceholder,
  })

  await expect(placeholder).toBeNull()
}

export const Fruit: Story = {
  play: filterThenPickApple,
}

async function showsThePresetLabel({ canvas }: PlayStep) {
  const field = canvas.getByDisplayValue(copy.showcaseReviewer)

  await expect(field).toBeVisible()
}

export const PresetValue: Story = {
  render: ComboboxShowcase,
  play: showsThePresetLabel,
}
