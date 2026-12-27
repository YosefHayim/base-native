import {
  ActivityGauge,
  type ActivityGaugeRing,
} from 'base-native/activity-gauge'
import { design } from 'base-native/design'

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
        description={copy.centerSubtitle}
        title={copy.centerTitle}
      />
    </FittedSample>
  )
}

const mediumGaugeSide = 300
const legendRowCount = 3
const legendGapCount = legendRowCount - 1
const legendRowHeight = design.labelSize
const gaugeLegendHeight =
  legendRowCount * legendRowHeight + legendGapCount * design.captionGap
const activityGaugeSampleWidth = mediumGaugeSide
const activityGaugeSampleHeight =
  mediumGaugeSide + design.dialogGap + gaugeLegendHeight

const walkMinutes = 186
const walkMaximum = 240
const rideMinutes = 42
const rideMaximum = 60
const swimMinutes = 20
const swimMaximum = 40

const walkRing = {
  amount: walkMinutes,
  label: copy.walkLabel,
  maximum: walkMaximum,
} satisfies ActivityGaugeRing

const rideRing = {
  amount: rideMinutes,
  label: copy.rideLabel,
  maximum: rideMaximum,
} satisfies ActivityGaugeRing

const swimRing = {
  amount: swimMinutes,
  label: copy.swimLabel,
  maximum: swimMaximum,
} satisfies ActivityGaugeRing

const sampleRings = [
  walkRing,
  rideRing,
  swimRing,
] satisfies readonly ActivityGaugeRing[]
