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
      sampleHeight={paginationSampleHeight}
      sampleWidth={paginationSampleWidth}
    >
      <PaginationNumbered
        currentLabel={currentPage}
        isFramed={false}
        nextLabel={copy.next}
        onPickPage={handlePagePress}
        pageLabels={numberedPageLabels}
        previousLabel={copy.previous}
        showsBreak={true}
      />
    </FittedSample>
  )
}

const pageCellCount = 5
const pageGapCount = 4
const sideGapCount = 2
const letterWidth = 8
const stepMarkSide = 16
const stepMarkCount = 2
const paginationSampleWidth =
  copy.previous.length * letterWidth +
  copy.next.length * letterWidth +
  stepMarkSide * stepMarkCount +
  theme.captionGap * stepMarkCount +
  theme.buttonPaddingHorizontal * sideGapCount * 2 +
  theme.controlHeight * pageCellCount +
  theme.actionGap * pageGapCount +
  theme.dialogGap * sideGapCount
const paginationSampleHeight = theme.controlHeight

const numberedPageLabels: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
  copy.pageTen,
]
