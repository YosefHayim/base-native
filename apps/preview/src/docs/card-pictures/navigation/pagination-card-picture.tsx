import { design } from 'touchmade/design'
import { PaginationNumbered } from 'touchmade/pagination'

import copy from '@/copy/pagination.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function PaginationCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={design.controlHeight}
      cardPictureWidth={paginationCardPictureWidth}
    >
      <PaginationNumbered
        pageLabels={numberedPageLabels}
        previousLabel="Back"
      />
    </FittedCardPicture>
  )
}

const paginationCardPictureWidth = 320

const numberedPageLabels: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
]
