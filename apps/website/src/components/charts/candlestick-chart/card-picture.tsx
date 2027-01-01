import { CandlestickChart } from 'touchmade/candlestick-chart'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { harbourDays } from './days'
import { writeEuros } from './showcase'
import copy from './words.json'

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
