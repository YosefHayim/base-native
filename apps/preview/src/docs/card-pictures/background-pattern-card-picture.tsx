import { BackgroundPattern } from 'touchmade/background-pattern'

import { FittedCardPicture } from './card-picture-frame'

export function BackgroundPatternCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={patternCardPictureHeight}
      cardPictureWidth={patternCardPictureWidth}
    >
      <BackgroundPattern entrance="none" />
    </FittedCardPicture>
  )
}

// The grid draws into this default box.
const patternCardPictureWidth = 240
const patternCardPictureHeight = 120
