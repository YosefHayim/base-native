import {
  ActivityGauge,
  type ActivityGaugeSize,
} from 'base-native/activity-gauge'
import copy from '@/copy/activity-gauge.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const gaugeRings = [
  { amount: 186, label: copy.walkLabel, maximum: 240 },
  { amount: 42, label: copy.rideLabel, maximum: 60 },
  { amount: 20, label: copy.swimLabel, maximum: 40 },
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
