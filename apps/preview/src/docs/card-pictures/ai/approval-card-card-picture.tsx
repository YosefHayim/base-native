import { ApprovalCard } from 'touchmade/approval-card'

import copy from '@/copy/approval-card.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function ApprovalCardCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <ApprovalCard
        changes={copy.sampleChanges}
        timeLabel={copy.sampleTime}
        title={copy.sampleTitle}
        value="approved"
      />
    </FittedCardPicture>
  )
}

const cardPictureWidth = 250
const cardPictureHeight = 246
