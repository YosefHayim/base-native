import { PaginationNumbered } from 'base-native/pagination'
import { theme } from 'base-native/theme'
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
      sampleHeight={theme.controlHeight}
      sampleWidth={paginationSampleWidth}
    >
      <PaginationNumbered
        currentLabel={currentPage}
        isFramed={false}
        nextLabel="Next"
        onPickPage={handlePagePress}
        pageLabels={numberedPageLabels}
        previousLabel="Back"
        showsBreak={false}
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
