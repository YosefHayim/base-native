import {
  ActivityGauge,
  type ActivityGaugeRing,
} from 'base-native/activity-gauge'
import { theme } from 'base-native/theme'

import copy from '@/copy/activity-gauge.json'

import { FittedSample } from './sample-frame'

export function ActivityGaugeSample() {
  return (
    <FittedSample
      sampleHeight={activityGaugeSampleHeight}
      sampleWidth={activityGaugeSampleWidth}
    >
      <ActivityGauge
        entrance="none"
        rings={sampleRings}
        subtitle={copy.centerSubtitle}
        title={copy.centerTitle}
      />
    </FittedSample>
  )
}

const legendGapCount = 3 - 1
const legendRowHeight = theme.labelSize
const gaugeLegendHeight =
  3 * legendRowHeight + legendGapCount * theme.captionGap
const activityGaugeSampleWidth = 300
const activityGaugeSampleHeight = 300 + theme.dialogGap + gaugeLegendHeight

const walkRing = {
  amount: 186,
  label: copy.walkLabel,
  maximum: 240,
} satisfies ActivityGaugeRing

const rideRing = {
  amount: 42,
  label: copy.rideLabel,
  maximum: 60,
} satisfies ActivityGaugeRing

const swimRing = {
  amount: 20,
  label: copy.swimLabel,
  maximum: 40,
} satisfies ActivityGaugeRing

const sampleRings = [
  walkRing,
  rideRing,
  swimRing,
] satisfies readonly ActivityGaugeRing[]
