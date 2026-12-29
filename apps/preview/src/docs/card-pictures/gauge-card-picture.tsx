import { Gauge } from 'touchmade/gauge'

import copy from '@/copy/gauge.json'
import { writeWhole } from '@/pages/gauge-showcase'

import { FittedCardPicture } from './card-picture-frame'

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
