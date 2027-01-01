import { LiveChart } from 'touchmade/live-chart'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { createPoints, readWatts } from './feed'
import { writeWatts } from './showcase'
import copy from './words.json'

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
