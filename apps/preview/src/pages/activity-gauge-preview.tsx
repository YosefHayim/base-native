import {
  ActivityGauge,
  type ActivityGaugeSize,
} from 'base-native/activity-gauge'
import copy from '@/copy/activity-gauge.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const walkMinutes = 186
const walkMaximum = 240
const rideMinutes = 42
const rideMaximum = 60
const swimMinutes = 20
const swimMaximum = 40

const gaugeRings = [
  { amount: walkMinutes, label: copy.walkLabel, maximum: walkMaximum },
  { amount: rideMinutes, label: copy.rideLabel, maximum: rideMaximum },
  { amount: swimMinutes, label: copy.swimLabel, maximum: swimMaximum },
]

interface GaugeSample {
  name: string
  api: string
  size: ActivityGaugeSize
}

const GAUGE_SAMPLES: readonly GaugeSample[] = [
  { name: copy.extraSmall, api: copy.extraSmallApi, size: 'extraSmall' },
  { name: copy.small, api: copy.smallApi, size: 'small' },
  { name: copy.medium, api: copy.mediumApi, size: 'medium' },
  { name: copy.large, api: copy.largeApi, size: 'large' },
]

function showGaugeSample(sample: GaugeSample) {
  return (
    <SampleCase
      key={sample.size}
      api={sample.api}
      name={sample.name}
      span="half"
    >
      <ActivityGauge
        entrance="none"
        rings={gaugeRings}
        size={sample.size}
        subtitle={copy.centerSubtitle}
        title={copy.centerTitle}
      />
    </SampleCase>
  )
}

export function ActivityGaugePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {GAUGE_SAMPLES.map(showGaugeSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
