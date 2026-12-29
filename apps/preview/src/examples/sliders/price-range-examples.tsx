import { PriceRange, type PriceRangeValue } from 'touchmade/price-range'

import copy from '@/copy/price-range.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { writePrice } from './price-range-showcase'

const laptopPrices: PriceRangeValue = [700, 1800]
const rents: PriceRangeValue = [900, 2400]
const ticketPrices: PriceRangeValue = [25, 100]
const deliveryPrices: PriceRangeValue = [2, 7]

export function PriceRangeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.countNote} title={copy.countTitle}>
        <ExampleCase api={copy.countApi} name={copy.countName} span="half">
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
        </ExampleCase>

        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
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
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.roomNote} title={copy.roomTitle}>
        <ExampleCase api={copy.fewApi} name={copy.fewName} span="half">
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
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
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
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
