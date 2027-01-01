import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import { RankedListExamples } from '@/examples/charts/ranked-list-examples'
import { RankedListShowcase } from '@/examples/charts/ranked-list-showcase'

const meta = {
  title: 'Ranked list',
  component: RankedListShowcase,
} satisfies Meta<typeof RankedListShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ExamplesStory() {
  return <RankedListExamples />
}

async function readSharedPlace({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: 'Place 3, Vase, $960' }),
  ).toBeInTheDocument()
  await expect(
    canvas.getByRole('button', { name: 'Place 3, Plate, $960' }),
  ).toBeInTheDocument()
  await expect(
    canvas.getByRole('button', { name: 'Place 5, Teapot, $610' }),
  ).toBeInTheDocument()
}

async function changeTheOrder({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText('Last week'))

  const bowl = await canvas.findByRole('button', {
    name: 'Place 1, Large bowl, $1,510',
  })
  const mug = canvas.getByRole('button', { name: 'Place 4, Blue mug, $1,130' })

  await waitFor(function checkRowsAreInOrder() {
    expect(bowl.getBoundingClientRect().top).toBeLessThan(
      mug.getBoundingClientRect().top,
    )
  })
}

async function openTheRest({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show all 7' }))

  await expect(
    await canvas.findByRole('button', { name: 'Place 7, Spoon rest, $38' }),
  ).toBeInTheDocument()
}

// The largest amount fills the room, and the others are measured against it.
async function measureBars({ canvas }: PlayStep) {
  await waitFor(function checkLengths() {
    const mugBar = canvas.getByTestId('bar-Blue mug').getBoundingClientRect()
    const vaseBar = canvas.getByTestId('bar-Vase').getBoundingClientRect()

    expect(vaseBar.width / mugBar.width).toBeCloseTo(960 / 1840, 2)
  })
}

export const EqualAmountsShareAPlace: Story = {
  play: readSharedPlace,
}

export const AnotherOrder: Story = {
  play: changeTheOrder,
}

export const ShowAll: Story = {
  play: openTheRest,
}

export const ExactBars: Story = {
  play: measureBars,
}

export const Examples: Story = {
  render: ExamplesStory,
}
