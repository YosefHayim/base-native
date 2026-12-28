import { Treemap } from 'touchmade/treemap'

import copy from '@/copy/treemap.json'
import { writeEuros } from '@/pages/treemap-showcase'

import { FittedSample } from './sample-frame'

const sampleWidth = 320
const sampleHeight = 320

export function TreemapSample() {
  return (
    <FittedSample sampleHeight={sampleHeight} sampleWidth={sampleWidth}>
      <Treemap
        entrance="none"
        formatValue={writeEuros}
        label={copy.sampleLabel}
        parts={copy.spending}
      />
    </FittedSample>
  )
}
