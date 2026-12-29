import { ScatterChart } from 'touchmade/scatter-chart'

import copy from '@/copy/scatter-chart.json'
import { writeEuros } from '@/pages/scatter-chart-showcase'

import { FittedCardPicture } from './card-picture-frame'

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
