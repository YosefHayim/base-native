import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, spyOn, waitFor } from 'storybook/test'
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

const PRESSED_HEIGHT = '31'
const LIFTED_HEIGHT = '-20'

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

// The key and the fingertip move together, so both have to arrive.
export const LiftsTheFingertip: Story = {
  play: async function pointAtMark({ canvas, userEvent }: PlayStep) {
    const mark = canvas.getByRole('img', { name: en.productName })
    const key = mark.querySelector('path')
    const fingertip = mark.querySelector('circle')
    const pressedKey = key?.getAttribute('d')

    await expect(fingertip).toHaveAttribute('cy', PRESSED_HEIGHT)

    await userEvent.hover(mark)
    await waitFor(async function isLifted() {
      await expect(fingertip).toHaveAttribute('cy', LIFTED_HEIGHT)
      await expect(key).not.toHaveAttribute('d', pressedKey)
    })

    await userEvent.unhover(mark)
    await waitFor(async function isPressedAgain() {
      await expect(fingertip).toHaveAttribute('cy', PRESSED_HEIGHT)
      await expect(key).toHaveAttribute('d', pressedKey)
    })
  },
}
