import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { WaterfallChart } from 'touchmade/waterfall-chart'

import copy from '@/copy/waterfall-chart.json'
import { WaterfallChartExamples } from '@/examples/charts/waterfall-chart-examples'
import {
  WaterfallChartShowcase,
  writeEuros,
} from '@/examples/charts/waterfall-chart-showcase'

const meta = {
  title: 'Waterfall chart',
  component: WaterfallChartExamples,
} satisfies Meta<typeof WaterfallChartExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShowcaseStory() {
  return <WaterfallChartShowcase />
}

function RightToLeftStory() {
  return (
    <DirectionProvider direction="rtl">
      <WaterfallChart
        entrance="none"
        formatValue={writeEuros}
        label={copy.crossLabel}
        start={copy.crossStart}
        steps={copy.crossSteps}
      />
    </DirectionProvider>
  )
}

function NothingStory() {
  return <WaterfallChart entrance="none" label={copy.sampleLabel} steps={[]} />
}

async function readStepByStep({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await expect(canvas.getByText('-€290')).toBeVisible()

  chart.focus()
  await userEvent.keyboard('{Home}{ArrowDown}')
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Classes: +€5,200, balance €11,600',
  )
  await expect(canvas.getByText('€11,600')).toBeVisible()

  await userEvent.keyboard('{End}')
  await expect(chart).toHaveAttribute('aria-valuetext', '30 April: €6,110')
}

async function readFromRightToLeft({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  chart.focus()
  await userEvent.keyboard('{Home}{ArrowDown}')
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Car repair: -€860, balance -€540',
  )

  await waitFor(function checkSides() {
    const stepName = canvas.getByText('Refund').getBoundingClientRect()
    const stepAmount = canvas.getByText('+€140').getBoundingClientRect()

    expect(stepName.left).toBeGreaterThan(stepAmount.left)
  })
}

async function readEmptyChart({ canvas }: PlayStep) {
  await expect(canvas.getByText('No changes yet')).toBeVisible()
}

export const Examples: Story = {}

export const StepByStep: Story = {
  render: ShowcaseStory,
  play: readStepByStep,
}

export const RightToLeft: Story = {
  render: RightToLeftStory,
  play: readFromRightToLeft,
}

export const Nothing: Story = {
  render: NothingStory,
  play: readEmptyChart,
}
