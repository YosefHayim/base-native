import { RankedList } from 'touchmade/ranked-list'

import copy from '@/copy/ranked-list.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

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
