import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/radio-group.json'
import { RadioGroupPreview } from '@/pages/radio-group-preview'

const meta = {
  title: 'Radio group',
  component: RadioGroupPreview,
  args: {
    orientation: 'vertical',
  },
} satisfies Meta<typeof RadioGroupPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pickCompact({ canvas, userEvent }: PlayStep) {
  const compact = canvas.getByRole('radio', { name: copy.compact })

  await userEvent.click(compact)

  await expect(compact).toBeChecked()
}

export const Vertical: Story = {
  play: pickCompact,
}

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal',
  },
}
