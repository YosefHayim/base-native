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

const SIDE_GAP_COUNT = 2

const STEP_MARK_COUNT = 2
const paginationSampleWidth =
  copy.previous.length * 8 +
  copy.next.length * 8 +
  16 * STEP_MARK_COUNT +
  theme.captionGap * STEP_MARK_COUNT +
  theme.buttonPaddingHorizontal * SIDE_GAP_COUNT * 2 +
  theme.controlHeight * 5 +
  theme.actionGap * 4 +
  theme.dialogGap * SIDE_GAP_COUNT
const paginationSampleHeight = theme.controlHeight

const numberedPageLabels: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
  copy.pageTen,
]
