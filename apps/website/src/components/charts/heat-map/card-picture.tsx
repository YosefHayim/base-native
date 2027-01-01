import { HeatMap } from 'touchmade/heat-map'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

const cardPictureWidth = 292
const cardPictureHeight = 196

export function HeatMapCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <HeatMap
        columns={copy.hours}
        entrance="none"
        label={copy.showcaseLabel}
        max={100}
        rows={copy.weekdays}
        values={copy.termValues}
      />
    </FittedCardPicture>
  )
}
