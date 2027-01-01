import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { Treemap } from 'touchmade/treemap'

import copy from '@/copy/treemap.json'
import { TreemapExamples } from '@/examples/charts/treemap-examples'
import { TreemapShowcase } from '@/examples/charts/treemap-showcase'

const meta = {
  title: 'Treemap',
  component: TreemapExamples,
} satisfies Meta<typeof TreemapExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShowcaseStory() {
  return <TreemapShowcase />
}

function NothingStory() {
  return <Treemap entrance="none" label={copy.sampleLabel} parts={[]} />
}

async function lookInsideAndGoBack({ canvas, userEvent }: PlayStep) {
  const food = await canvas.findByRole('button', {
    name: 'Food, €730, 24%, 4 parts inside',
  })

  await userEvent.click(food)

  const groceries = await canvas.findByRole('button', {
    name: 'Groceries, €452, 62%',
  })

  // It can be pressed once the picture has come to rest.
  await waitFor(function checkCanBePressed() {
    expect(groceries).toBeEnabled()
  })

  await userEvent.click(groceries)
  await expect(canvas.getByText('€452, 62%')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Back, Spending in March' }),
  )
  await expect(
    await canvas.findByRole('button', {
      name: 'Home, €1,485, 49%, 4 parts inside',
    }),
  ).toBeInTheDocument()
}

// Bank fees have no room for a name, so they stand below the areas.
async function findSmallPart({ canvas }: PlayStep) {
  await waitFor(function checkItFadedIn() {
    expect(canvas.getByText('Bank fees')).toBeVisible()
  })

  await expect(canvas.getByText('€9, 0.3%')).toBeVisible()
}

async function readNothing({ canvas }: PlayStep) {
  await expect(canvas.getByText('Nothing to show yet')).toBeVisible()
}

export const Examples: Story = {}

export const LookInsideAndGoBack: Story = {
  render: ShowcaseStory,
  play: lookInsideAndGoBack,
}

export const SmallPartsKeepTheirName: Story = {
  render: ShowcaseStory,
  play: findSmallPart,
}

export const Nothing: Story = {
  render: NothingStory,
  play: readNothing,
}
