import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { Metric } from 'touchmade/metric'

import copy from '@/copy/metric.json'
import { MetricExamples } from '@/examples/lists-and-tables/metric-examples'
import { MetricShowcase } from '@/examples/lists-and-tables/metric-showcase'

import { holdMovements } from '@/stories/steps/held-movements'

const fewerWalkIns = {
  amount: copy.walkInsChange,
  comparison: copy.walkInsComparison,
  trend: 'negative' as const,
}

const walkInsOfTheWeek = {
  amounts: [32, 36, 28, 30, 22, 18, 14],
  label: copy.walkInsLineLabel,
}

const weeklyNoteMenu = {
  actions: [{ id: 'open-note', label: copy.openNote }],
  overflowLabel: copy.overflow,
}

function WalkInsWithAMenu() {
  return (
    <Metric
      change={fewerWalkIns}
      figure={copy.walkInsFigure}
      label={copy.walkInsLabel}
      line={walkInsOfTheWeek}
      mark={null}
      menu={weeklyNoteMenu}
    />
  )
}

function NotesWithALetter() {
  return (
    <Metric
      change={null}
      figure={copy.notesFigure}
      label={copy.notesLabel}
      line={null}
      mark={copy.mark}
      menu={null}
    />
  )
}

const meta = {
  title: 'Metric',
  component: MetricShowcase,
} satisfies Meta<typeof MetricShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openWeeklyNoteMenu({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.overflow }))

  await waitFor(async function showOpenNote() {
    const openNote = screen.getByRole('menuitem', { name: copy.openNote })

    await expect(openNote).toBeVisible()
  })
}

async function changePeriodAndKind({ canvas, userEvent }: PlayStep) {
  const drawing = canvas.getByRole('img', { name: copy.showcaseLineLabel })

  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseBars }))
  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseYear }))

  await waitFor(function checkOnlyTheYearIsLeft() {
    expect(canvas.getByText(copy.showcaseYearChange)).toBeVisible()
    expect(canvas.queryByText(copy.showcaseWeekChange)).toBeNull()
    expect(drawing.querySelectorAll('rect')).toHaveLength(12)
  })
}

// A line becomes any other line. Seven bars can't become twelve, so they fade.
async function changePeriodOfLineAndBars({ canvas, userEvent }: PlayStep) {
  const { endMovements } = holdMovements()
  const drawing = canvas.getByRole('img', { name: copy.showcaseLineLabel })

  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseYear }))
  await expect(drawing.querySelectorAll('svg')).toHaveLength(1)

  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseBars }))
  await endMovements()
  await expect(drawing.querySelectorAll('rect')).toHaveLength(12)

  await userEvent.click(canvas.getByRole('tab', { name: copy.showcaseWeek }))
  await expect(drawing.querySelectorAll('svg')).toHaveLength(2)

  await endMovements()
  await expect(drawing.querySelectorAll('rect')).toHaveLength(7)
}

export const PeriodAndKind: Story = {
  play: changePeriodAndKind,
}

export const LineMovesAndBarsFade: Story = {
  play: changePeriodOfLineAndBars,
}

export const KindsOfDrawing: Story = {
  render: MetricExamples,
}

export const WalkInsAndTheirMenu: Story = {
  render: WalkInsWithAMenu,
  play: openWeeklyNoteMenu,
}

export const LetterWithoutAChange: Story = {
  render: NotesWithALetter,
}
