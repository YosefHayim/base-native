import { PriceRange, type PriceRangeValue } from 'touchmade/price-range'

import copy from '@/copy/price-range.json'

import { FittedSample } from './sample-frame'

const prices: PriceRangeValue = [30, 90]

export function PriceRangeSample() {
  return (
    <FittedSample sampleHeight={210} sampleWidth={280}>
      <PriceRange
        counts={copy.sampleCounts}
        defaultValue={prices}
        entrance="none"
        words={{
          highestPrice: copy.highestLabel,
          lowestPrice: copy.lowestLabel,
        }}
        label={copy.sampleLabel}
        max={140}
        min={0}
        step={10}
      />
    </FittedSample>
  )
}
