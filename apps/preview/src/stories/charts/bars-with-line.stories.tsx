import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { BarsWithLine } from 'touchmade/bars-with-line'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/bars-with-line.json'
import { BarsWithLineExamples } from '@/examples/charts/bars-with-line-examples'
import { BarsWithLineShowcase } from '@/examples/charts/bars-with-line-showcase'

const meta = {
  title: 'Bars with a line',
  component: BarsWithLineExamples,
} satisfies Meta<typeof BarsWithLineExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const noBars = { name: copy.salesName, readings: [] }

function ShowcaseStory() {
  return <BarsWithLineShowcase />
}

function GapStory() {
  return (
    <BarsWithLine
      bars={copy.gapBars}
      entrance="none"
      label={copy.gapLabel}
      line={copy.gapAverage}
    />
  )
}

function RightToLeftStory() {
  return (
    <DirectionProvider direction="rtl">
      <BarsWithLine
        bars={copy.lossBars}
        entrance="none"
        label={copy.lossLabel}
        line={copy.lossTotal}
        scale="shared"
      />
    </DirectionProvider>
  )
}

function NothingStory() {
  return (
    <BarsWithLine
      bars={noBars}
      entrance="none"
      label={copy.sampleLabel}
      line={noBars}
    />
  )
}

async function readBothNumbers({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await expect(canvas.getByText('€11,200')).toBeVisible()
  await expect(canvas.getByText('€17.60')).toBeVisible()

  chart.focus()
  await userEvent.keyboard('{ArrowLeft}')

  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Aug: Sales €8,300, Average order €19.20',
  )
  await expect(canvas.getByText('€19.20')).toBeVisible()
}

async function readMissingNumber({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  chart.focus()
  await userEvent.keyboard('{Home}{ArrowRight}{ArrowRight}')

  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Wed: Orders 0, Average order no number',
  )
  await expect(canvas.getByText('–')).toBeVisible()
}

// The first quarter stands on the right, so the left arrow goes on in time.
async function readFromRightToLeft({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  chart.focus()
  await userEvent.keyboard('{Home}{ArrowLeft}')

  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Q2: Profit -1800, Balance -6000',
  )

  await waitFor(function checkOrderOfQuarters() {
    const firstQuarter = canvas.getByText('Q1').getBoundingClientRect()
    const lastQuarter = canvas.getByText('Q4').getBoundingClientRect()

    expect(firstQuarter.left).toBeGreaterThan(lastQuarter.left)
  })
}

async function readEmptyChart({ canvas }: PlayStep) {
  await expect(canvas.getByText('No numbers yet')).toBeVisible()
}

export const Examples: Story = {}

export const BothNumbersOfAMonth: Story = {
  render: ShowcaseStory,
  play: readBothNumbers,
}

export const ADayWithoutANumber: Story = {
  render: GapStory,
  play: readMissingNumber,
}

export const RightToLeft: Story = {
  render: RightToLeftStory,
  play: readFromRightToLeft,
}

export const Nothing: Story = {
  render: NothingStory,
  play: readEmptyChart,
}
