import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, spyOn } from 'storybook/test'
import { BrandWord } from 'touchmade/brand-mark'

import en from '@/en.json'

const meta = {
  title: 'Brand mark',
  component: BrandWord,
  args: { label: en.productName },
} satisfies Meta<typeof BrandWord>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const mistakes = { report: spyOn(console, 'error') }

// The mark stands on every page, so one mistake of it shows everywhere.
export const DrawsWithoutMistakes: Story = {
  beforeEach: function listenForMistakes() {
    mistakes.report = spyOn(console, 'error')
  },
  play: async function drawMark({ canvas }: PlayStep) {
    const mark = canvas.getByRole('img', { name: en.productName })

    await expect(mark).toBeVisible()
    await expect(mistakes.report).not.toHaveBeenCalled()
  },
}
