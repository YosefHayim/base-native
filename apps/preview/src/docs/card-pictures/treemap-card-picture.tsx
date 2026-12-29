import { Treemap } from 'touchmade/treemap'

import copy from '@/copy/treemap.json'
import { writeEuros } from '@/pages/treemap-showcase'

import { FittedCardPicture } from './card-picture-frame'

const cardPictureWidth = 320
const cardPictureHeight = 320

export function TreemapCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <Treemap
        entrance="none"
        formatValue={writeEuros}
        label={copy.sampleLabel}
        parts={copy.spending}
      />
    </FittedCardPicture>
  )
}
