import { Bubble, BubbleContent } from 'touchmade/bubble'

import copy from '@/copy/bubble.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function BubbleCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={bubbleCardPictureHeight}
      cardPictureWidth={bubbleCardPictureWidth}
    >
      <Bubble entrance="none">
        <BubbleContent>{copy.startMessage}</BubbleContent>
      </Bubble>
    </FittedCardPicture>
  )
}

// The start message on one line, plus the bubble padding.
const bubbleCardPictureWidth = 250
const bubbleCardPictureHeight = 46
