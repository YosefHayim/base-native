import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { GoalBar } from 'touchmade/goal-bar'

import copy from '@/copy/goal-bar.json'
import { GoalBarExamples } from '@/examples/charts/goal-bar-examples'
import { GoalBarShowcase } from '@/examples/charts/goal-bar-showcase'

const meta = {
  title: 'Goal bar',
  component: GoalBarExamples,
} satisfies Meta<typeof GoalBarExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShowcaseStory() {
  return <GoalBarShowcase />
}

function RightToLeftStory() {
  return (
    <DirectionProvider direction="rtl">
      <GoalBar entrance="none" goals={copy.lossGoals} label={copy.lossLabel} />
    </DirectionProvider>
  )
}

function NoGoalStory() {
  return (
    <GoalBar
      entrance="none"
      goals={copy.noGoalGoals}
      label={copy.noGoalLabel}
    />
  )
}

function NothingStory() {
  return <GoalBar entrance="none" goals={[]} label={copy.sampleLabel} />
}

// Reading begins at the first goal, not at the last one.
async function readEveryGoal({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await expect(canvas.getByText('€7,400')).toBeVisible()

  chart.focus()
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Sales: 85%, Now €42,600, Goal €50,000, To go €7,400, Earlier €36,800',
  )

  await userEvent.keyboard('{ArrowDown}')
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'New customers: 122%, Now 318, Goal 260, Over the goal 58, Earlier 214',
  )
  await expect(canvas.getByText('Over the goal')).toBeVisible()
}

async function readFromRightToLeft({ canvas, userEvent }: PlayStep) {
  const chart = canvas.getByRole('slider')

  chart.focus()
  await userEvent.keyboard('{ArrowDown}')
  await expect(chart).toHaveAttribute(
    'aria-valuetext',
    'Station: -37%, Now -1500, Goal 4000, To go 5500, Earlier -900',
  )

  await waitFor(function checkSides() {
    const goalName = canvas.getByText('Airport').getBoundingClientRect()
    const goalShare = canvas.getByText('0%').getBoundingClientRect()

    expect(goalName.left).toBeGreaterThan(goalShare.left)
  })
}

async function readWithoutGoal({ canvas }: PlayStep) {
  await expect(canvas.getByText('No goal yet')).toBeVisible()
  await expect(canvas.getByRole('slider')).toHaveAttribute(
    'aria-valuetext',
    'Newsletter readers: No goal yet, Now 412',
  )
}

async function readEmptyChart({ canvas }: PlayStep) {
  await expect(canvas.getByText('No goals yet')).toBeVisible()
}

export const Examples: Story = {}

export const EveryGoal: Story = {
  render: ShowcaseStory,
  play: readEveryGoal,
}

export const RightToLeft: Story = {
  render: RightToLeftStory,
  play: readFromRightToLeft,
}

export const NoGoalYet: Story = {
  render: NoGoalStory,
  play: readWithoutGoal,
}

export const Nothing: Story = {
  render: NothingStory,
  play: readEmptyChart,
}
