import { ActivityGauge } from 'base-native/activity-gauge'

import copy from '@/copy/activity-gauge.json'

import { createPlayground } from '../playground-section/playground'

const rings = [
  { label: copy.walkLabel, amount: 186, maximum: 240 },
  { label: copy.rideLabel, amount: 42, maximum: 60 },
  { label: copy.swimLabel, amount: 20, maximum: 40 },
]

export const activityGaugePlayground = createPlayground({
  control: ActivityGauge,
  apiRows: copy.api,
  importsByPath: { 'base-native/activity-gauge': { ActivityGauge } },
  start: (
    <ActivityGauge
      rings={rings}
      title={copy.centerTitle}
      description={copy.centerSubtitle}
    />
  ),
})
