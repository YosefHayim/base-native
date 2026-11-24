import type { Meta, StoryObj } from '@storybook/react-native'
import { Metric } from 'base-native/metric'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/metric.json'

const weekCounts = [32, 36, 28, 30, 22, 18, 14]

const risingChange = {
  amount: copy.ordersChange,
  comparison: copy.ordersComparison,
  trend: 'positive' as const,
}

const fallingChange = {
  amount: copy.walkInsChange,
  comparison: copy.walkInsComparison,
  trend: 'negative' as const,
}

const noteMenu = {
  actions: [{ id: 'open-note', label: copy.openNote }],
  overflowLabel: copy.overflow,
}

const walkInLine = {
  amounts: weekCounts,
  label: copy.walkInsLineLabel,
}

interface MetricSample {
  change: typeof risingChange | typeof fallingChange | null
  figure: string
  label: string
  line: typeof walkInLine | null
  mark: string | null
  menu: typeof noteMenu | null
}

function showMetric(sample: MetricSample) {
  return (
    <Metric
      change={sample.change}
      figure={sample.figure}
      label={sample.label}
      line={sample.line}
      mark={sample.mark}
      menu={sample.menu}
    />
  )
}

function MetricSimple() {
  return showMetric({
    change: risingChange,
    figure: copy.ordersFigure,
    label: copy.ordersLabel,
    line: null,
    mark: null,
    menu: null,
  })
}

function MetricSimpleActions() {
  return showMetric({
    change: risingChange,
    figure: copy.ordersFigure,
    label: copy.ordersLabel,
    line: null,
    mark: null,
    menu: noteMenu,
  })
}

function MetricIcon() {
  return showMetric({
    change: null,
    figure: copy.notesFigure,
    label: copy.notesLabel,
    line: null,
    mark: copy.mark,
    menu: null,
  })
}

function MetricIconActions() {
  return showMetric({
    change: null,
    figure: copy.notesFigure,
    label: copy.notesLabel,
    line: null,
    mark: copy.mark,
    menu: noteMenu,
  })
}

function MetricSparkline() {
  return showMetric({
    change: fallingChange,
    figure: copy.walkInsFigure,
    label: copy.walkInsLabel,
    line: walkInLine,
    mark: null,
    menu: null,
  })
}

function MetricSparklineActions() {
  return showMetric({
    change: fallingChange,
    figure: copy.walkInsFigure,
    label: copy.walkInsLabel,
    line: walkInLine,
    mark: null,
    menu: noteMenu,
  })
}

const meta = {
  title: 'Metric',
  component: MetricSimple,
} satisfies Meta<typeof MetricSimple>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openOverflow({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.overflow })

  await userEvent.click(trigger)

  await waitFor(async function showOpenNote() {
    const openNote = screen.getByRole('menuitem', { name: copy.openNote })

    await expect(openNote).toBeVisible()
  })
}

export const Simple: Story = {}

export const SimpleActions: Story = {
  render: MetricSimpleActions,
  play: openOverflow,
}

export const Icon: Story = {
  render: MetricIcon,
}

export const IconActions: Story = {
  render: MetricIconActions,
}

export const Sparkline: Story = {
  render: MetricSparkline,
}

export const SparklineActions: Story = {
  render: MetricSparklineActions,
}
