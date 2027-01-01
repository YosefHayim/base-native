import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { ActivityFeed } from 'touchmade/activity-feed'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/activity-feed.json'
import { ActivityFeedExamples } from '@/examples/lists-and-tables/activity-feed-examples'
import { ActivityFeedShowcase } from '@/examples/lists-and-tables/activity-feed-showcase'

const meta = {
  title: 'Activity feed',
  component: ActivityFeedShowcase,
} satisfies Meta<typeof ActivityFeedShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const EARLIEST_CHANGE = 'measured the walls'

async function readTheHistory({ canvas, userEvent }: PlayStep) {
  const history = canvas.getByRole('button', { name: '3 earlier 2 new' })

  await expect(canvas.queryByText(EARLIEST_CHANGE, PART_OF_LINE)).toBeNull()

  history.focus()
  await userEvent.keyboard('{Enter}')

  await waitFor(async function seesTheHistory() {
    const line = canvas.getByText(EARLIEST_CHANGE, PART_OF_LINE)

    await expect(line).toBeVisible()
    await expect(history).toHaveAccessibleName('Show less')
  })

  await userEvent.keyboard('{Enter}')

  await waitFor(async function seesNothingNew() {
    await expect(history).toHaveAccessibleName('3 earlier')
    await expect(canvas.queryByText(EARLIEST_CHANGE, PART_OF_LINE)).toBeNull()
  })
}

async function addAChange({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseChoose }),
  )

  await canvas.findByRole('button', { name: '4 earlier 2 new' })
  await expect(
    canvas.getByText(copy.chosen.action, PART_OF_LINE),
  ).toBeInTheDocument()
}

async function goToTheTiles({ canvas, userEvent }: PlayStep) {
  const [, tilesThatGoSomewhere] = canvas.getAllByRole('button', {
    name: NAMES_THE_TILES,
  })

  if (tilesThatGoSomewhere == null) {
    throw new Error('Both examples show the kitchen tiles')
  }

  await userEvent.click(tilesThatGoSomewhere)
  await canvas.findByText('This is where Kitchen tiles opens')
}

function NAMES_THE_TILES(name: string) {
  return name.startsWith('Kitchen tiles')
}

async function openTheFile({ canvas, userEvent }: PlayStep) {
  const file = canvas.getByRole('button', { name: copy.quoteOpen })

  await userEvent.click(file)
  await canvas.findByText(copy.quoteAnswer)

  // The file opens, and the history of its entry stays closed.
  await expect(
    canvas.queryByText('asked for tiles from last year', PART_OF_LINE),
  ).toBeNull()
}

function RightToLeftFeed() {
  return (
    <DirectionProvider direction="rtl">
      <ActivityFeed defaultOpenItemIds={['paint']} items={copy.items} />
    </DirectionProvider>
  )
}

const PART_OF_LINE = { exact: false }

export const ReadTheHistory: Story = { play: readTheHistory }

export const SomebodyChangesIt: Story = { play: addAChange }

export const GoToTheThing: Story = {
  render: ActivityFeedExamples,
  play: goToTheTiles,
}

export const FileInTheNewsOpens: Story = {
  render: ActivityFeedExamples,
  play: openTheFile,
}

export const RightToLeft: Story = { render: RightToLeftFeed }
