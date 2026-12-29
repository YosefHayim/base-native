import { ScatterChart } from 'touchmade/scatter-chart'

import copy from '@/copy/scatter-chart.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { writeEuros } from '@/examples/charts/scatter-chart-showcase'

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
