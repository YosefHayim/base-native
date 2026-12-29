import { HundredSquares } from 'touchmade/hundred-squares'

import copy from '@/copy/hundred-squares.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function HundredSquaresCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={450} cardPictureWidth={260}>
      <HundredSquares
        entrance="none"
        label={copy.sampleLabel}
        parts={copy.sampleParts}
      />
    </FittedCardPicture>
  )
}
