import type { Meta, StoryObj } from '@storybook/react-native'
import { RadarChart, type RadarScore } from 'base-native/radar-chart'
import { expect } from 'storybook/test'

import copy from '@/copy/radar-chart.json'

const clarityPortion = 0.92
const pacePortion = 0.64
const carePortion = 0.78
const craftPortion = 0.5
const reachPortion = 0.84

const sampleScores: readonly RadarScore[] = [
  { label: copy.clarity, portion: clarityPortion },
  { label: copy.pace, portion: pacePortion },
  { label: copy.care, portion: carePortion },
  { label: copy.craft, portion: craftPortion },
  { label: copy.reach, portion: reachPortion },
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
