import type { Meta, StoryObj } from '@storybook/react-native'
import { Text } from 'react-native'
import { expect, screen } from 'storybook/test'
import { CheckMark } from 'touchmade/check-mark'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'touchmade/select'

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

const PACK_SIZES = [6, 12]
const PACK_WORDS = 'Pack of '

function PackSelect() {
  return (
    <Select defaultValue="6">
      <SelectTrigger label="Pack">
        <SelectValue placeholder="Choose a pack" />
      </SelectTrigger>

      <SelectContent>
        {PACK_SIZES.map(function showPack(size) {
          return (
            <SelectItem key={size} value={`${size}`}>
              {PACK_WORDS}
              {size}
            </SelectItem>
          )
        })}

        <SelectItem value="gift">
          <CheckMark />
          <Text>Gift box</Text>
        </SelectItem>
      </SelectContent>
    </Select>
  )
}

async function showsLabelsOfSeveralParts({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('combobox', { name: 'Pack, Pack of 6' })

  await expect(trigger).toHaveTextContent('Pack of 6')

  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('option', { name: 'Pack of 12' }))
  await expect(trigger).toHaveTextContent('Pack of 12')

  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('option', { name: 'Gift box' }))
  await expect(trigger).toHaveTextContent('Gift box')
}

export const LabelsOfSeveralParts: Story = {
  render: PackSelect,
  play: showsLabelsOfSeveralParts,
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
