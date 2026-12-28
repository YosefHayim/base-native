import { LiveChart } from 'touchmade/live-chart'

import copy from '@/copy/live-chart.json'
import { createPoints, readWatts } from '@/pages/live-chart-feed'
import { writeWatts } from '@/pages/live-chart-showcase'

import { FittedSample } from './sample-frame'

const sampleWidth = 292
const sampleHeight = 262

const ridePoints = createPoints(320, {
  readValue: readWatts,
  milliseconds: 250,
})

export function LiveChartSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <LiveChart
        entrance="none"
        formatValue={writeWatts}
        label={copy.sampleLabel}
        points={ridePoints}
      />
    </FittedSample>
  )
}
