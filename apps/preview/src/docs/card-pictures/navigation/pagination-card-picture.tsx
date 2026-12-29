import { useState } from 'react'
import { design } from 'touchmade/design'
import { PaginationNumbered } from 'touchmade/pagination'

import copy from '@/copy/pagination.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function PaginationCardPicture() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function handlePagePress(pageLabel: string) {
    setCurrentPage(pageLabel)
  }

  return (
    <FittedCardPicture
      cardPictureHeight={design.controlHeight}
      cardPictureWidth={paginationCardPictureWidth}
    >
      <PaginationNumbered
        currentLabel={currentPage}
        framed={false}
        nextLabel="Next"
        onPageChange={handlePagePress}
        pageLabels={numberedPageLabels}
        previousLabel="Back"
        showBreak={false}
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
