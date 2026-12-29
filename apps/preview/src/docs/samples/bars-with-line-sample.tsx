import { BarsWithLine } from 'touchmade/bars-with-line'

import copy from '@/copy/bars-with-line.json'

import { FittedSample } from './sample-frame'

export function BarsWithLineSample() {
  return (
    <FittedSample sampleHeight={380} sampleWidth={300}>
      <BarsWithLine
        bars={copy.sampleBars}
        entrance="none"
        label={copy.sampleLabel}
        line={copy.sampleLine}
      />
    </FittedSample>
  )
}
