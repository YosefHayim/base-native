import { ActivityGauge, type ActivityGaugeSize } from 'touchmade/activity-gauge'
import copy from '@/copy/activity-gauge.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

interface GaugeExample {
  name: string
  api: string
  size: ActivityGaugeSize
}

const GAUGE_EXAMPLES: readonly GaugeExample[] = [
  { name: copy.extraSmall, api: copy.extraSmallApi, size: 'xs' },
  { name: copy.small, api: copy.smallApi, size: 'sm' },
  { name: copy.medium, api: copy.mediumApi, size: 'md' },
  { name: copy.large, api: copy.largeApi, size: 'lg' },
]

function showGaugeExample(example: GaugeExample) {
  return (
    <ExampleCase
      key={example.size}
      api={example.api}
      name={example.name}
      span="half"
    >
      <ActivityGauge
        entrance="none"
        rings={gaugeRings}
        size={example.size}
        description={copy.centerSubtitle}
        title={copy.centerTitle}
      />
    </ExampleCase>
  )
}

export function ActivityGaugeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {GAUGE_EXAMPLES.map(showGaugeExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
