import type { Meta, StoryObj } from '@storybook/react-native'
import { GradientPicker } from 'base-native/gradient-picker'
import { expect } from 'storybook/test'

import copy from '@/copy/gradient-picker.json'

const meta = {
  title: 'Gradient picker',
  component: GradientPicker,
  args: {
    copy,
    startingKind: 'linear',
  },
} satisfies Meta<typeof GradientPicker>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function addThenRemoveAStop({ canvas, userEvent }: PlayStep) {
  const addStop = canvas.getByRole('button', { name: copy.addStop })

  await userEvent.click(addStop)

  const addedCount = canvas.getByLabelText(copy.stopCountLabel)

  await expect(addedCount).toHaveTextContent('3')

  const removeStop = canvas.getByRole('button', { name: copy.removeStop })

  await userEvent.click(removeStop)

  const removedCount = canvas.getByLabelText(copy.stopCountLabel)

  await expect(removedCount).toHaveTextContent('2')

  await userEvent.click(removeStop)

  const keptCount = canvas.getByLabelText(copy.stopCountLabel)

  await expect(keptCount).toHaveTextContent('2')
}

export const Linear: Story = {
  play: addThenRemoveAStop,
}

export const Radial: Story = {
  args: {
    startingKind: 'radial',
  },
}
