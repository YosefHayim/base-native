import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect, fireEvent, spyOn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { HeatMap } from 'touchmade/heat-map'

import copy from '@/copy/heat-map.json'
import { HeatMapExamples } from '@/examples/charts/heat-map-examples'
import { HeatMapShowcase } from '@/examples/charts/heat-map-showcase'

const meta = {
  title: 'Heat map',
  component: HeatMapExamples,
} satisfies Meta<typeof HeatMapExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShowcaseStory() {
  return <HeatMapShowcase />
}

function BudgetStory() {
  return (
    <HeatMap
      columns={copy.budgetColumns}
      entrance="none"
      label={copy.budgetLabel}
      rows={copy.budgetRows}
      values={copy.budgetValues}
    />
  )
}

function RightToLeftStory() {
  return (
    <DirectionProvider direction="rtl">
      <View dir="rtl">
        <BudgetStory />
      </View>
    </DirectionProvider>
  )
}

// Points at the middle of a cell, counted from the left edge of the drawing.
async function pointAtCell(map: HTMLElement, across: number, down: number) {
  // The legend is there first, the cells follow once the width is known.
  await waitFor(function checkDrawn() {
    expect(map.querySelectorAll('svg').length).toBeGreaterThan(1)
  })

  const drawing = map.querySelector('svg')

  if (drawing == null) {
    throw new Error('The map has no drawing.')
  }

  const place = drawing.getBoundingClientRect()
  const pointedAt = {
    clientX: place.left + place.width * across,
    clientY: place.top + place.height * down,
    bubbles: true,
  }
  const pointed = document.elementFromPoint(
    pointedAt.clientX,
    pointedAt.clientY,
  )

  if (pointed == null) {
    throw new Error('Nothing can be pointed at.')
  }

  await fireEvent.pointerMove(pointed, pointedAt)
}

async function readTwoRows({ canvas }: PlayStep) {
  const map = canvas.getByRole('slider')

  await pointAtCell(map, 0.96, 0.93)
  await waitFor(function checkSundayEvening() {
    expect(canvas.getByText('Sun, 20:00')).toBeVisible()
    expect(map).toHaveAttribute('aria-valuetext', 'Sun, 20:00: 0%')
  })

  await pointAtCell(map, 0.04, 0.07)
  await waitFor(function checkMondayMorning() {
    expect(map).toHaveAttribute('aria-valuetext', 'Mon, 7:00: 62%')
  })
}

async function changeSeason({ canvas, userEvent }: PlayStep) {
  const map = canvas.getByRole('slider')

  await userEvent.click(
    canvas.getByRole('tab', { name: copy.showcaseHolidays }),
  )
  map.focus()

  await expect(map).toHaveAttribute('aria-valuetext', 'Mon, 7:00: 40%')
}

async function readByArrowKeys({ canvas, userEvent }: PlayStep) {
  const map = canvas.getByRole('slider')

  map.focus()
  await expect(map).toHaveAttribute('aria-valuetext', 'Food, Jan: 40')

  await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}')
  await expect(map).toHaveAttribute('aria-valuetext', 'Travel, Feb: 95')

  await userEvent.keyboard('{End}')
  await expect(map).toHaveAttribute('aria-valuetext', 'Travel, Jun: No data')
}

// The first month stands on the right there.
async function readFromRightToLeft({ canvas }: PlayStep) {
  const map = canvas.getByRole('slider')

  await pointAtCell(map, 0.92, 0.1)

  await waitFor(function checkFirstMonth() {
    expect(map).toHaveAttribute('aria-valuetext', 'Food, Jan: 40')
  })
}

const roomValues = [
  [10, 20],
  [30, 40],
]

function SameNamesStory() {
  return (
    <HeatMap
      columns={['Morning', 'Evening']}
      entrance="none"
      label="Two rooms with one name"
      rows={['Studio', 'Studio']}
      values={roomValues}
    />
  )
}

function watchErrors() {
  spyOn(console, 'error')
}

async function readBothRooms({ canvas, userEvent }: PlayStep) {
  const map = canvas.getByRole('slider')

  map.focus()
  await userEvent.keyboard('{ArrowDown}')
  await expect(map).toHaveAttribute('aria-valuetext', 'Studio, Morning: 30')

  // React says here that two rows share a key, and may mix them up.
  await expect(console.error).not.toHaveBeenCalled()
}

export const Examples: Story = {}

export const TwoRowsWithOneName: Story = {
  render: SameNamesStory,
  beforeEach: watchErrors,
  play: readBothRooms,
}

export const TouchTellsTheValue: Story = {
  render: ShowcaseStory,
  play: readTwoRows,
}

export const AnotherSeason: Story = {
  render: ShowcaseStory,
  play: changeSeason,
}

export const ReadByArrowKeys: Story = {
  render: BudgetStory,
  play: readByArrowKeys,
}

export const RightToLeft: Story = {
  render: RightToLeftStory,
  play: readFromRightToLeft,
}
