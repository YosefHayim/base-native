import { Gauge } from 'touchmade/gauge'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { writeWhole } from './showcase'
import copy from './words.json'

const cardPictureWidth = 236
const cardPictureHeight = 196

export function GaugeCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <Gauge
        areas={copy.airAreas}
        entrance="none"
        formatTick={writeWhole}
        formatValue={writeWhole}
        label={copy.sampleLabel}
        max={2000}
        value={610}
        variant="needle"
      />
    </FittedCardPicture>
  )
}
