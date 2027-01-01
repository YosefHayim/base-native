import { ScatterChart } from 'touchmade/scatter-chart'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { writeEuros } from './showcase'
import copy from './words.json'

const cardPictureWidth = 320
const cardPictureHeight = 350

export function ScatterChartCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <ScatterChart
        acrossLabel={copy.acrossLabel}
        entrance="none"
        formatUp={writeEuros}
        groups={copy.flats}
        label={copy.sampleLabel}
        upLabel={copy.upLabel}
      />
    </FittedCardPicture>
  )
}
