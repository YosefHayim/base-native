import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ActivityGauge,
  type ActivityGaugeRing,
  type ActivityGaugeSize,
} from 'base-native/activity-gauge'
import { expect } from 'storybook/test'

import copy from '@/copy/activity-gauge.json'

const sampleRings: readonly ActivityGaugeRing[] = [
  { amount: 186, label: copy.walkLabel, maximum: 240 },
  { amount: 42, label: copy.rideLabel, maximum: 60 },
  { amount: 20, label: copy.swimLabel, maximum: 40 },
]

interface GaugeStoryProps {
  size: ActivityGaugeSize
}

function GaugeStory({ size }: GaugeStoryProps) {
  return (
    <ActivityGauge
      rings={sampleRings}
      size={size}
      subtitle={copy.centerSubtitle}
      title={copy.centerTitle}
    />
  )
}

const meta = {
  title: 'Activity gauge',
  component: GaugeStory,
} satisfies Meta<typeof GaugeStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheGauge({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.centerTitle)).toBeVisible()
  await expect(canvas.getByText(copy.centerSubtitle)).toBeVisible()
  await expect(canvas.getByText(copy.walkLabel)).toBeVisible()
}

export const ExtraSmall: Story = {
  args: {
    size: 'extraSmall',
  },
}

export const Small: Story = {
  args: {
    size: 'small',
  },
}

export const Medium: Story = {
  args: {
    size: 'medium',
  },
  play: showTheGauge,
}

export const Large: Story = {
  args: {
    size: 'large',
  },
}
