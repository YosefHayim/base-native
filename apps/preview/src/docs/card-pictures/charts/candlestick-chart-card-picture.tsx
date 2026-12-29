import { CandlestickChart } from 'touchmade/candlestick-chart'

import copy from '@/copy/candlestick-chart.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { harbourDays } from '@/examples/charts/candlestick-chart-days'
import { writeEuros } from '@/examples/charts/candlestick-chart-showcase'

const cardPictureWidth = 292
const cardPictureHeight = 360

export function CandlestickChartCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <CandlestickChart
        days={harbourDays}
        entrance="none"
        formatValue={writeEuros}
        label={copy.showcaseLabel}
        span={22}
      />
    </FittedCardPicture>
  )
}
