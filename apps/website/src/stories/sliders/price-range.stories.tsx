import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/price-range.json'
import { PriceRangeShowcase } from '@/examples/sliders/price-range-showcase'

const meta = {
  title: 'Price range',
  component: PriceRangeShowcase,
} satisfies Meta<typeof PriceRangeShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function moveByKeyboard({ canvas, userEvent }: PlayStep) {
  const lowestHandle = await canvas.findByRole('slider', {
    name: copy.lowestLabel,
  })

  lowestHandle.focus()
  await userEvent.keyboard('{ArrowRight}{ArrowRight}')

  await expect(lowestHandle).toHaveAttribute('aria-valuetext', '€110')
  await expect(canvas.getByDisplayValue('€110')).toBeVisible()
}

async function typePrice({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: copy.highestLabel })

  await userEvent.click(field)
  await userEvent.clear(field)
  await userEvent.type(field, '95{Enter}')

  await expect(
    await canvas.findByRole('slider', { name: copy.highestLabel }),
  ).toHaveAttribute('aria-valuetext', '€95')
}

async function countAllPrices({ canvas, userEvent }: PlayStep) {
  let stayCount = 0

  for (const count of copy.showcaseCounts) {
    stayCount += count
  }

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseReset }),
  )

  await expect(
    canvas.getByRole('button', {
      name: `${copy.showcaseShow} ${stayCount} ${copy.showcaseStays}`,
    }),
  ).toBeVisible()
  await expect(canvas.getByDisplayValue('€440+')).toBeVisible()
}

export const MovedByKeyboard: Story = {
  play: moveByKeyboard,
}

export const TypedPrice: Story = {
  play: typePrice,
}

export const AllPrices: Story = {
  play: countAllPrices,
}
