import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { HundredSquaresExamples } from '@/examples/charts/hundred-squares-examples'
import { HundredSquaresShowcase } from '@/examples/charts/hundred-squares-showcase'

const meta = {
  title: 'Hundred squares',
  component: HundredSquaresShowcase,
} satisfies Meta<typeof HundredSquaresShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ExamplesStory() {
  return <HundredSquaresExamples />
}

async function hearTheTinyShare({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('img', {
      name: 'Nights by country: Italy 48 squares, Germany 27 squares, France 16 squares, Spain 9 squares, Iceland 0 squares',
    }),
  ).toBeInTheDocument()

  await expect(
    canvas.getByRole('button', {
      name: 'Iceland, 14, 0.3%, 0 squares, Too small for a square',
    }),
  ).toBeInTheDocument()
}

async function standOut({ canvas, userEvent }: PlayStep) {
  const germany = canvas.getByRole('button', {
    name: 'Germany, 1,302, 27%, 27 squares',
  })

  await userEvent.click(germany)
  await expect(germany).toHaveAttribute('aria-pressed', 'true')

  await userEvent.click(germany)
  await expect(germany).toHaveAttribute('aria-pressed', 'false')
}

export const NothingVanishes: Story = {
  play: hearTheTinyShare,
}

export const PressAPart: Story = {
  play: standOut,
}

export const Examples: Story = {
  render: ExamplesStory,
}
