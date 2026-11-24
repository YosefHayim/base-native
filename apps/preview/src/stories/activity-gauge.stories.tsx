import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ActivityGauge,
  type ActivityGaugeRing,
  type ActivityGaugeSize,
} from 'base-native/activity-gauge'

import copy from '@/copy/activity-gauge.json'

const walkMinutes = 186
const walkMaximum = 240
const rideMinutes = 42
const rideMaximum = 60
const swimMinutes = 20
const swimMaximum = 40

const sampleRings: readonly ActivityGaugeRing[] = [
  { amount: walkMinutes, label: copy.walkLabel, maximum: walkMaximum },
  { amount: rideMinutes, label: copy.rideLabel, maximum: rideMaximum },
  { amount: swimMinutes, label: copy.swimLabel, maximum: swimMaximum },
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
}

export const Large: Story = {
  args: {
    size: 'large',
  },
}
