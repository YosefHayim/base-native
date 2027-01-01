import { RankedList } from 'touchmade/ranked-list'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

export function RankedListCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={345} cardPictureWidth={300}>
      <RankedList
        entrance="none"
        label={copy.sampleLabel}
        rows={copy.sampleRows}
      />
    </FittedCardPicture>
  )
}
