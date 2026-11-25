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

const paginationSampleWidth = theme.dialogMaxWidth
const paginationSampleHeight = theme.controlHeight

const numberedPageLabels: readonly string[] = [
  copy.pageOne,
  copy.pageTwo,
  copy.pageThree,
  copy.pageTen,
]
