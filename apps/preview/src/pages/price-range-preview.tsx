import { PriceRange, type PriceRangeValue } from 'touchmade/price-range'

import copy from '@/copy/price-range.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { writePrice } from './price-range-showcase'

const laptopPrices: PriceRangeValue = [700, 1800]
const rents: PriceRangeValue = [900, 2400]
const ticketPrices: PriceRangeValue = [25, 100]
const deliveryPrices: PriceRangeValue = [2, 7]

export function PriceRangePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.countNote} title={copy.countTitle}>
        <SampleCase api={copy.countApi} name={copy.countName} span="half">
          <PriceRange
            countLabel={copy.countWords}
            counts={copy.laptopCounts}
            defaultValue={laptopPrices}
            formatValue={writePrice}
            words={{
              highestPrice: copy.highestLabel,
              lowestPrice: copy.lowestLabel,
            }}
            label={copy.countLabel}
            max={3000}
            min={300}
            step={10}
          />
        </SampleCase>

        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <PriceRange
            counts={copy.rentCounts}
            defaultValue={rents}
            formatValue={writePrice}
            words={{
              highestPrice: copy.highestLabel,
              lowestPrice: copy.lowestLabel,
            }}
            label={copy.openLabel}
            max={2400}
            min={400}
            openEnded
            step={50}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.roomNote} title={copy.roomTitle}>
        <SampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <PriceRange
            counts={copy.fewCounts}
            defaultValue={ticketPrices}
            formatValue={writePrice}
            words={{
              highestPrice: copy.highestLabel,
              lowestPrice: copy.lowestLabel,
            }}
            label={copy.fewLabel}
            max={150}
            min={0}
            step={25}
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <PriceRange
            counts={copy.disabledCounts}
            defaultValue={deliveryPrices}
            disabled
            formatValue={writePrice}
            words={{
              highestPrice: copy.highestLabel,
              lowestPrice: copy.lowestLabel,
            }}
            label={copy.disabledLabel}
            max={10}
            min={0}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
