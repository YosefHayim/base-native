import { ApprovalCard } from 'touchmade/approval-card'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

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
