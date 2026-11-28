import type { Meta, StoryObj } from '@storybook/react-native'
import { RadarChart, type RadarScore } from 'base-native/radar-chart'
import { expect } from 'storybook/test'

import copy from '@/copy/radar-chart.json'

const sampleScores: readonly RadarScore[] = [
  { label: copy.clarity, portion: 0.92 },
  { label: copy.pace, portion: 0.64 },
  { label: copy.care, portion: 0.78 },
  { label: copy.craft, portion: 0.5 },
  { label: copy.reach, portion: 0.84 },
]

function ScoresStory() {
  return <RadarChart scores={sampleScores} />
}

const meta = {
  title: 'Radar chart',
  component: ScoresStory,
} satisfies Meta<typeof ScoresStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheScores({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.clarity)).toBeVisible()
  await expect(canvas.getByText(copy.reach)).toBeVisible()
}

export const Scores: Story = {
  play: showTheScores,
}
