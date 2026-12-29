import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { BadgeLinkExamples } from '@/examples/words-and-labels/badge-link-examples'

const meta = {
  title: 'Badge link',
  component: BadgeLinkExamples,
} satisfies Meta<typeof BadgeLinkExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

export const Default: Story = {}

// After the press the sample has nothing left to open.
async function isAButtonOnlyWithAPress({ canvas }: PlayStep) {
  const link = canvas.getByRole('button', {
    name: 'New Check the latest release',
  })

  link.click()

  await canvas.findByText('Opened')
  await expect(canvas.queryByRole('button')).toBeNull()
}

export const ButtonOnlyWithAPress: Story = {
  play: isAButtonOnlyWithAPress,
}
