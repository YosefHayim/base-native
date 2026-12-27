import { design } from 'base-native/design'
import { PaginationNumbered } from 'base-native/pagination'
import { useState } from 'react'

import copy from '@/copy/pagination.json'

import { FittedSample } from './sample-frame'

export function PaginationSample() {
  const [currentPage, setCurrentPage] = useState(copy.pageOne)

  function handlePagePress(pageLabel: string) {
    setCurrentPage(pageLabel)
  }

  return (
    <FittedSample
      sampleHeight={design.controlHeight}
      sampleWidth={paginationSampleWidth}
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
    </FittedSample>
  )
}

const paginationSampleWidth = 320

const numberedPageLabels: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
]
