import { PaginationNumbered } from 'base-native/pagination'
import { theme } from 'base-native/theme'

import copy from '@/copy/pagination.json'

import { FittedSample } from './sample-frame'

export function PaginationSample() {
  return (
    <FittedSample
      sampleHeight={paginationSampleHeight}
      sampleWidth={paginationSampleWidth}
    >
      <PaginationNumbered
        currentLabel={copy.pageOne}
        isFramed={false}
        nextLabel={copy.next}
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
const paginationSampleWidth =
  copy.previous.length * letterWidth +
  copy.next.length * letterWidth +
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
