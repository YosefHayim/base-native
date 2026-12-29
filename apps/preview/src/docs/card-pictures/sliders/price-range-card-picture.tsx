import { PriceRange, type PriceRangeValue } from 'touchmade/price-range'

import copy from '@/copy/price-range.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

const prices: PriceRangeValue = [30, 90]

export function PriceRangeCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={210} cardPictureWidth={280}>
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
    </FittedCardPicture>
  )
}
