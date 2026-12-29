import { RankedList } from 'touchmade/ranked-list'

import copy from '@/copy/ranked-list.json'

import { FittedSample } from './sample-frame'

export function RankedListSample() {
  return (
    <FittedSample sampleHeight={345} sampleWidth={300}>
      <RankedList
        entrance="none"
        label={copy.sampleLabel}
        rows={copy.sampleRows}
      />
    </FittedSample>
  )
}
