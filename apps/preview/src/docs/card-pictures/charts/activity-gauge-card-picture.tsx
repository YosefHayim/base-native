import { ActivityGauge, type ActivityGaugeRing } from 'touchmade/activity-gauge'
import { design } from 'touchmade/design'

import copy from '@/copy/activity-gauge.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function ActivityGaugeCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={activityGaugeCardPictureHeight}
      cardPictureWidth={activityGaugeCardPictureWidth}
    >
      <ActivityGauge
        entrance="none"
        rings={sampleRings}
        description={copy.centerSubtitle}
        title={copy.centerTitle}
      />
    </FittedCardPicture>
  )
}

const mediumGaugeSide = 300
const legendRowCount = 3
const legendGapCount = legendRowCount - 1
const legendRowHeight = design.labelSize
const gaugeLegendHeight =
  legendRowCount * legendRowHeight + legendGapCount * design.captionGap
const activityGaugeCardPictureWidth = mediumGaugeSide
const activityGaugeCardPictureHeight =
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
