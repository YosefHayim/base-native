import { HundredSquares } from 'touchmade/hundred-squares'

import copy from '@/copy/hundred-squares.json'

import { FittedSample } from './sample-frame'

export function HundredSquaresSample() {
  return (
    <FittedSample sampleHeight={450} sampleWidth={260}>
      <HundredSquares
        entrance="none"
        label={copy.sampleLabel}
        parts={copy.sampleParts}
      />
    </FittedSample>
  )
}
