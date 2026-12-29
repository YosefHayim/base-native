import { CandlestickChart } from 'touchmade/candlestick-chart'

import copy from '@/copy/candlestick-chart.json'
import { harbourDays } from '@/pages/candlestick-chart-days'
import { writeEuros } from '@/pages/candlestick-chart-showcase'

import { FittedCardPicture } from './card-picture-frame'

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
