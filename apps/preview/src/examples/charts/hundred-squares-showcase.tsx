import { HundredSquares } from 'touchmade/hundred-squares'

import copy from '@/copy/hundred-squares.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { ChartHeading } from './chart-heading'

export function HundredSquaresShowcase() {
  return (
    <ShowcaseSheet>
      <ChartHeading line={copy.showcaseLine} title={copy.showcaseTitle} />

      <HundredSquares
        entrance="none"
        formatValue={writeNights}
        label={copy.showcaseLabel}
        parts={copy.showcaseParts}
      />
    </ShowcaseSheet>
  )
}

function writeNights(amount: number) {
  return amount.toLocaleString('en')
}
