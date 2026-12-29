import { LiveChart } from 'touchmade/live-chart'

import copy from '@/copy/live-chart.json'
import { createPoints, readWatts } from '@/pages/live-chart-feed'
import { writeWatts } from '@/pages/live-chart-showcase'

import { FittedCardPicture } from './card-picture-frame'

const cardPictureWidth = 292
const cardPictureHeight = 262

const ridePoints = createPoints(320, {
  readValue: readWatts,
  milliseconds: 250,
})

export function LiveChartCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <LiveChart
        entrance="none"
        formatValue={writeWatts}
        label={copy.sampleLabel}
        points={ridePoints}
      />
    </FittedCardPicture>
  )
}
