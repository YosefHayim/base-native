import { HundredSquares } from 'touchmade/hundred-squares'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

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
