import {
  ActivityGauge,
  type ActivityGaugeRing,
  type ActivityGaugeSize,
} from 'base-native/activity-gauge'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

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

const looks = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  sample: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

interface ActivityGaugeSample {
  caption: string
  size: ActivityGaugeSize
}

const activityGaugeSamples: readonly ActivityGaugeSample[] = [
  { caption: copy.extraSmall, size: 'extraSmall' },
  { caption: copy.small, size: 'small' },
  { caption: copy.medium, size: 'medium' },
  { caption: copy.large, size: 'large' },
]

function showActivityGaugeSample(sample: ActivityGaugeSample) {
  return (
    <View key={sample.size} style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>
      <ActivityGauge
        rings={sampleRings}
        size={sample.size}
        subtitle={copy.centerSubtitle}
        title={copy.centerTitle}
      />
    </View>
  )
}

export function ActivityGaugePreview() {
  return (
    <View style={looks.stack}>
      {activityGaugeSamples.map(showActivityGaugeSample)}
    </View>
  )
}
