import { PriceRange } from 'base-native/price-range'

import copy from '@/copy/price-range.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const priceRangePlayground = createPlayground({
  control: PriceRange,
  apiRows: copy.api,
  importsByPath: { 'base-native/price-range': { PriceRange } },
  start: (
    <PriceRange
      countLabel={copy.showcaseStays}
      counts={copy.sampleCounts}
      highestLabel={copy.highestLabel}
      label={copy.showcaseLabel}
      lowestLabel={copy.lowestLabel}
      max={180}
      min={40}
      onValueChange={changesSetting('value')}
      openEnded
      step={10}
      value={[70, 130]}
    />
  ),
  leavesOut: ['defaultValue'],
  dataTypes: { value: 'PriceRangeValue' },
})
