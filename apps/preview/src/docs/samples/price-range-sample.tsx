import { PriceRange, type PriceRangeValue } from 'base-native/price-range'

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
        highestLabel={copy.highestLabel}
        label={copy.sampleLabel}
        lowestLabel={copy.lowestLabel}
        max={140}
        min={0}
        step={10}
      />
    </FittedSample>
  )
}
